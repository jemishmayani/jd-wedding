/* Tiny template engine for the wedding site (no dependencies). */
(function () {
  "use strict";
  var SVG = "http://www.w3.org/2000/svg";
  var WHOLE = /^\s*\{\{([^}]*)\}\}\s*$/;
  var PART = /\{\{([^}]*)\}\}/g;
  function lookup(scope, path) {
    path = path.trim();
    if (path === "true") return true;
    if (path === "false") return false;
    if (path === "null") return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    var parts = path.split("."), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  function interp(str, scope) {
    var m = str.match(WHOLE);
    if (m) return lookup(scope, m[1]);
    return str.replace(PART, function (_, p) { var v = lookup(scope, p); return v == null ? "" : String(v); });
  }
  function child(scope, extra) { var s = Object.create(scope); for (var k in extra) s[k] = extra[k]; return s; }
  function renderNode(node, scope, out) {
    if (node.nodeType === 3) {
      var tv = node.nodeValue;
      out.appendChild(document.createTextNode(tv.indexOf("{{") < 0 ? tv : tv.replace(PART, function (_, q) { var v = lookup(scope, q); return v == null ? "" : String(v); })));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === "sc-for") {
      var list = interp(node.getAttribute("list") || "", scope) || [];
      var as = node.getAttribute("as") || "item";
      for (var i = 0; i < list.length; i++) {
        var extra = { $index: i }; extra[as] = list[i];
        var s = child(scope, extra);
        for (var c = node.firstChild; c; c = c.nextSibling) renderNode(c, s, out);
      }
      return;
    }
    if (tag === "sc-if") {
      if (interp(node.getAttribute("value") || "", scope)) for (var c2 = node.firstChild; c2; c2 = c2.nextSibling) renderNode(c2, scope, out);
      return;
    }
    var el = node.namespaceURI === SVG ? document.createElementNS(SVG, node.tagName) : document.createElement(tag);
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], name = at.name, val = at.value;
      if (name.indexOf("hint-") === 0) continue;
      if (/^on[a-z]+$/i.test(name)) {
        var fn = interp(val, scope);
        if (typeof fn === "function") { el.__h = el.__h || {}; el.__h[name.slice(2).toLowerCase()] = fn; }
        continue;
      }
      var v = val.indexOf("{{") < 0 ? val : interp(val, scope);
      if (v === false || v == null) continue;
      if (v === true) v = "";
      if (at.namespaceURI) el.setAttributeNS(at.namespaceURI, name, String(v));
      else el.setAttribute(name, String(v));
    }
    var src = node.content ? node.content : node;
    for (var c3 = src.firstChild; c3; c3 = c3.nextSibling) renderNode(c3, scope, el);
    out.appendChild(el);
  }
  function dispatch(e) { var h = this.__h && this.__h[e.type]; if (h) h(e); }
  function bindEvents(el) {
    if (el.__h) { el.__bound = el.__bound || {}; for (var t in el.__h) if (!el.__bound[t]) { el.addEventListener(t, dispatch); el.__bound[t] = 1; } }
  }
  function bindTree(n) { if (n.nodeType !== 1) return; bindEvents(n); for (var c = n.firstChild; c; c = c.nextSibling) bindTree(c); }
  function patchNode(o, n) {
    if (o.nodeType !== n.nodeType || (o.nodeType === 1 && (o.localName !== n.localName || o.namespaceURI !== n.namespaceURI))) { bindTree(n); o.parentNode.replaceChild(n, o); return; }
    if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    if (o.nodeType !== 1) return;
    var i, a;
    for (i = o.attributes.length - 1; i >= 0; i--) { a = o.attributes[i]; if (!n.hasAttribute(a.name)) o.removeAttribute(a.name); }
    for (i = 0; i < n.attributes.length; i++) { a = n.attributes[i]; if (o.getAttribute(a.name) !== a.value) { if (a.namespaceURI) o.setAttributeNS(a.namespaceURI, a.name, a.value); else o.setAttribute(a.name, a.value); } }
    o.__h = n.__h; bindEvents(o);
    patchChildren(o, n);
  }
  function patchChildren(o, n) {
    var oc = o.childNodes, nc = Array.prototype.slice.call(n.childNodes), i;
    for (i = 0; i < nc.length; i++) {
      if (i < oc.length) patchNode(oc[i], nc[i]);
      else { bindTree(nc[i]); o.appendChild(nc[i]); }
    }
    while (oc.length > nc.length) o.removeChild(oc[oc.length - 1]);
  }
  var root, tpl, comp, queued = false, mounted = false;
  function render() {
    queued = false;
    var vals = comp.renderVals();
    var frag = document.createDocumentFragment();
    for (var c = tpl.content.firstChild; c; c = c.nextSibling) renderNode(c, vals, frag);
    patchChildren(root, frag);
    if (vals.lang) document.documentElement.lang = vals.lang;
    if (!mounted) { mounted = true; if (comp.componentDidMount) comp.componentDidMount(); }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(render); } }
  window.DCLogic = function DCLogic(props) { this.props = props || {}; this.state = {}; };
  window.DCLogic.prototype.setState = function (p) {
    var u = typeof p === "function" ? p(this.state, this.props) : p;
    this.state = Object.assign({}, this.state, u); schedule();
  };
  window.DCLogic.prototype.forceUpdate = function () { schedule(); };
  window.DCBoot = function (Component) {
    root = document.getElementById("app");
    tpl = document.getElementById("tpl");
    comp = new Component(window.SITE_PROPS || {});
    render();
  };
})();
