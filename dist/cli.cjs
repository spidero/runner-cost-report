const importMetaUrl = require('url').pathToFileURL(__filename).href;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/yaml/dist/nodes/identity.js
var require_identity = __commonJS({
  "node_modules/yaml/dist/nodes/identity.js"(exports2) {
    "use strict";
    var ALIAS = /* @__PURE__ */ Symbol.for("yaml.alias");
    var DOC = /* @__PURE__ */ Symbol.for("yaml.document");
    var MAP = /* @__PURE__ */ Symbol.for("yaml.map");
    var PAIR = /* @__PURE__ */ Symbol.for("yaml.pair");
    var SCALAR = /* @__PURE__ */ Symbol.for("yaml.scalar");
    var SEQ = /* @__PURE__ */ Symbol.for("yaml.seq");
    var NODE_TYPE = /* @__PURE__ */ Symbol.for("yaml.node.type");
    var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
    var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
    var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
    var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
    var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
    var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
    function isCollection(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case MAP:
          case SEQ:
            return true;
        }
      return false;
    }
    function isNode(node) {
      if (node && typeof node === "object")
        switch (node[NODE_TYPE]) {
          case ALIAS:
          case MAP:
          case SCALAR:
          case SEQ:
            return true;
        }
      return false;
    }
    var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
    exports2.ALIAS = ALIAS;
    exports2.DOC = DOC;
    exports2.MAP = MAP;
    exports2.NODE_TYPE = NODE_TYPE;
    exports2.PAIR = PAIR;
    exports2.SCALAR = SCALAR;
    exports2.SEQ = SEQ;
    exports2.hasAnchor = hasAnchor;
    exports2.isAlias = isAlias;
    exports2.isCollection = isCollection;
    exports2.isDocument = isDocument;
    exports2.isMap = isMap;
    exports2.isNode = isNode;
    exports2.isPair = isPair;
    exports2.isScalar = isScalar;
    exports2.isSeq = isSeq;
  }
});

// node_modules/yaml/dist/visit.js
var require_visit = __commonJS({
  "node_modules/yaml/dist/visit.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove node");
    function visit(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = visit_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        visit_(null, node, visitor_, Object.freeze([]));
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    function visit_(key, node, visitor, path) {
      const ctrl = callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visit_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = visit_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = visit_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = visit_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    async function visitAsync(node, visitor) {
      const visitor_ = initVisitor(visitor);
      if (identity.isDocument(node)) {
        const cd = await visitAsync_(null, node.contents, visitor_, Object.freeze([node]));
        if (cd === REMOVE)
          node.contents = null;
      } else
        await visitAsync_(null, node, visitor_, Object.freeze([]));
    }
    visitAsync.BREAK = BREAK;
    visitAsync.SKIP = SKIP;
    visitAsync.REMOVE = REMOVE;
    async function visitAsync_(key, node, visitor, path) {
      const ctrl = await callVisitor(key, node, visitor, path);
      if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
        replaceNode(key, path, ctrl);
        return visitAsync_(key, ctrl, visitor, path);
      }
      if (typeof ctrl !== "symbol") {
        if (identity.isCollection(node)) {
          path = Object.freeze(path.concat(node));
          for (let i = 0; i < node.items.length; ++i) {
            const ci = await visitAsync_(i, node.items[i], visitor, path);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              node.items.splice(i, 1);
              i -= 1;
            }
          }
        } else if (identity.isPair(node)) {
          path = Object.freeze(path.concat(node));
          const ck = await visitAsync_("key", node.key, visitor, path);
          if (ck === BREAK)
            return BREAK;
          else if (ck === REMOVE)
            node.key = null;
          const cv = await visitAsync_("value", node.value, visitor, path);
          if (cv === BREAK)
            return BREAK;
          else if (cv === REMOVE)
            node.value = null;
        }
      }
      return ctrl;
    }
    function initVisitor(visitor) {
      if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) {
        return Object.assign({
          Alias: visitor.Node,
          Map: visitor.Node,
          Scalar: visitor.Node,
          Seq: visitor.Node
        }, visitor.Value && {
          Map: visitor.Value,
          Scalar: visitor.Value,
          Seq: visitor.Value
        }, visitor.Collection && {
          Map: visitor.Collection,
          Seq: visitor.Collection
        }, visitor);
      }
      return visitor;
    }
    function callVisitor(key, node, visitor, path) {
      if (typeof visitor === "function")
        return visitor(key, node, path);
      if (identity.isMap(node))
        return visitor.Map?.(key, node, path);
      if (identity.isSeq(node))
        return visitor.Seq?.(key, node, path);
      if (identity.isPair(node))
        return visitor.Pair?.(key, node, path);
      if (identity.isScalar(node))
        return visitor.Scalar?.(key, node, path);
      if (identity.isAlias(node))
        return visitor.Alias?.(key, node, path);
      return void 0;
    }
    function replaceNode(key, path, node) {
      const parent = path[path.length - 1];
      if (identity.isCollection(parent)) {
        parent.items[key] = node;
      } else if (identity.isPair(parent)) {
        if (key === "key")
          parent.key = node;
        else
          parent.value = node;
      } else if (identity.isDocument(parent)) {
        parent.contents = node;
      } else {
        const pt = identity.isAlias(parent) ? "alias" : "scalar";
        throw new Error(`Cannot replace node with ${pt} parent`);
      }
    }
    exports2.visit = visit;
    exports2.visitAsync = visitAsync;
  }
});

// node_modules/yaml/dist/doc/directives.js
var require_directives = __commonJS({
  "node_modules/yaml/dist/doc/directives.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    var escapeChars = {
      "!": "%21",
      ",": "%2C",
      "[": "%5B",
      "]": "%5D",
      "{": "%7B",
      "}": "%7D"
    };
    var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
    var Directives = class _Directives {
      constructor(yaml, tags) {
        this.docStart = null;
        this.docEnd = false;
        this.yaml = Object.assign({}, _Directives.defaultYaml, yaml);
        this.tags = Object.assign({}, _Directives.defaultTags, tags);
      }
      clone() {
        const copy = new _Directives(this.yaml, this.tags);
        copy.docStart = this.docStart;
        return copy;
      }
      /**
       * During parsing, get a Directives instance for the current document and
       * update the stream state according to the current version's spec.
       */
      atDocument() {
        const res = new _Directives(this.yaml, this.tags);
        switch (this.yaml.version) {
          case "1.1":
            this.atNextDocument = true;
            break;
          case "1.2":
            this.atNextDocument = false;
            this.yaml = {
              explicit: _Directives.defaultYaml.explicit,
              version: "1.2"
            };
            this.tags = Object.assign({}, _Directives.defaultTags);
            break;
        }
        return res;
      }
      /**
       * @param onError - May be called even if the action was successful
       * @returns `true` on success
       */
      add(line, onError) {
        if (this.atNextDocument) {
          this.yaml = { explicit: _Directives.defaultYaml.explicit, version: "1.1" };
          this.tags = Object.assign({}, _Directives.defaultTags);
          this.atNextDocument = false;
        }
        const parts = line.trim().split(/[ \t]+/);
        const name = parts.shift();
        switch (name) {
          case "%TAG": {
            if (parts.length !== 2) {
              onError(0, "%TAG directive should contain exactly two parts");
              if (parts.length < 2)
                return false;
            }
            const [handle, prefix] = parts;
            this.tags[handle] = prefix;
            return true;
          }
          case "%YAML": {
            this.yaml.explicit = true;
            if (parts.length !== 1) {
              onError(0, "%YAML directive should contain exactly one part");
              return false;
            }
            const [version] = parts;
            if (version === "1.1" || version === "1.2") {
              this.yaml.version = version;
              return true;
            } else {
              const isValid = /^\d+\.\d+$/.test(version);
              onError(6, `Unsupported YAML version ${version}`, isValid);
              return false;
            }
          }
          default:
            onError(0, `Unknown directive ${name}`, true);
            return false;
        }
      }
      /**
       * Resolves a tag, matching handles to those defined in %TAG directives.
       *
       * @returns Resolved tag, which may also be the non-specific tag `'!'` or a
       *   `'!local'` tag, or `null` if unresolvable.
       */
      tagName(source, onError) {
        if (source === "!")
          return "!";
        if (source[0] !== "!") {
          onError(`Not a valid tag: ${source}`);
          return null;
        }
        if (source[1] === "<") {
          const verbatim = source.slice(2, -1);
          if (verbatim === "!" || verbatim === "!!") {
            onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
            return null;
          }
          if (source[source.length - 1] !== ">")
            onError("Verbatim tags must end with a >");
          return verbatim;
        }
        const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
        if (!suffix)
          onError(`The ${source} tag has no suffix`);
        const prefix = this.tags[handle];
        if (prefix) {
          try {
            return prefix + decodeURIComponent(suffix);
          } catch (error) {
            onError(String(error));
            return null;
          }
        }
        if (handle === "!")
          return source;
        onError(`Could not resolve tag: ${source}`);
        return null;
      }
      /**
       * Given a fully resolved tag, returns its printable string form,
       * taking into account current tag prefixes and defaults.
       */
      tagString(tag) {
        for (const [handle, prefix] of Object.entries(this.tags)) {
          if (tag.startsWith(prefix))
            return handle + escapeTagName(tag.substring(prefix.length));
        }
        return tag[0] === "!" ? tag : `!<${tag}>`;
      }
      toString(doc) {
        const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
        const tagEntries = Object.entries(this.tags);
        let tagNames;
        if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
          const tags = {};
          visit.visit(doc.contents, (_key, node) => {
            if (identity.isNode(node) && node.tag)
              tags[node.tag] = true;
          });
          tagNames = Object.keys(tags);
        } else
          tagNames = [];
        for (const [handle, prefix] of tagEntries) {
          if (handle === "!!" && prefix === "tag:yaml.org,2002:")
            continue;
          if (!doc || tagNames.some((tn) => tn.startsWith(prefix)))
            lines.push(`%TAG ${handle} ${prefix}`);
        }
        return lines.join("\n");
      }
    };
    Directives.defaultYaml = { explicit: false, version: "1.2" };
    Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
    exports2.Directives = Directives;
  }
});

// node_modules/yaml/dist/doc/anchors.js
var require_anchors = __commonJS({
  "node_modules/yaml/dist/doc/anchors.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var visit = require_visit();
    function anchorIsValid(anchor) {
      if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
        const sa = JSON.stringify(anchor);
        const msg = `Anchor must not contain whitespace or control characters: ${sa}`;
        throw new Error(msg);
      }
      return true;
    }
    function anchorNames(root) {
      const anchors = /* @__PURE__ */ new Set();
      visit.visit(root, {
        Value(_key, node) {
          if (node.anchor)
            anchors.add(node.anchor);
        }
      });
      return anchors;
    }
    function findNewAnchor(prefix, exclude) {
      for (let i = 1; true; ++i) {
        const name = `${prefix}${i}`;
        if (!exclude.has(name))
          return name;
      }
    }
    function createNodeAnchors(doc, prefix) {
      const aliasObjects = [];
      const sourceObjects = /* @__PURE__ */ new Map();
      let prevAnchors = null;
      return {
        onAnchor: (source) => {
          aliasObjects.push(source);
          prevAnchors ?? (prevAnchors = anchorNames(doc));
          const anchor = findNewAnchor(prefix, prevAnchors);
          prevAnchors.add(anchor);
          return anchor;
        },
        /**
         * With circular references, the source node is only resolved after all
         * of its child nodes are. This is why anchors are set only after all of
         * the nodes have been created.
         */
        setAnchors: () => {
          for (const source of aliasObjects) {
            const ref = sourceObjects.get(source);
            if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) {
              ref.node.anchor = ref.anchor;
            } else {
              const error = new Error("Failed to resolve repeated object (this should not happen)");
              error.source = source;
              throw error;
            }
          }
        },
        sourceObjects
      };
    }
    exports2.anchorIsValid = anchorIsValid;
    exports2.anchorNames = anchorNames;
    exports2.createNodeAnchors = createNodeAnchors;
    exports2.findNewAnchor = findNewAnchor;
  }
});

// node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = __commonJS({
  "node_modules/yaml/dist/doc/applyReviver.js"(exports2) {
    "use strict";
    function applyReviver(reviver, obj, key, val) {
      if (val && typeof val === "object") {
        if (Array.isArray(val)) {
          for (let i = 0, len = val.length; i < len; ++i) {
            const v0 = val[i];
            const v1 = applyReviver(reviver, val, String(i), v0);
            if (v1 === void 0)
              delete val[i];
            else if (v1 !== v0)
              val[i] = v1;
          }
        } else if (val instanceof Map) {
          for (const k of Array.from(val.keys())) {
            const v0 = val.get(k);
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              val.delete(k);
            else if (v1 !== v0)
              val.set(k, v1);
          }
        } else if (val instanceof Set) {
          for (const v0 of Array.from(val)) {
            const v1 = applyReviver(reviver, val, v0, v0);
            if (v1 === void 0)
              val.delete(v0);
            else if (v1 !== v0) {
              val.delete(v0);
              val.add(v1);
            }
          }
        } else {
          for (const [k, v0] of Object.entries(val)) {
            const v1 = applyReviver(reviver, val, k, v0);
            if (v1 === void 0)
              delete val[k];
            else if (v1 !== v0)
              val[k] = v1;
          }
        }
      }
      return reviver.call(obj, key, val);
    }
    exports2.applyReviver = applyReviver;
  }
});

// node_modules/yaml/dist/nodes/toJS.js
var require_toJS = __commonJS({
  "node_modules/yaml/dist/nodes/toJS.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function toJS(value, arg, ctx) {
      if (Array.isArray(value))
        return value.map((v, i) => toJS(v, String(i), ctx));
      if (value && typeof value.toJSON === "function") {
        if (!ctx || !identity.hasAnchor(value))
          return value.toJSON(arg, ctx);
        const data = { aliasCount: 0, count: 1, res: void 0 };
        ctx.anchors.set(value, data);
        ctx.onCreate = (res2) => {
          data.res = res2;
          delete ctx.onCreate;
        };
        const res = value.toJSON(arg, ctx);
        if (ctx.onCreate)
          ctx.onCreate(res);
        return res;
      }
      if (typeof value === "bigint" && !ctx?.keep)
        return Number(value);
      return value;
    }
    exports2.toJS = toJS;
  }
});

// node_modules/yaml/dist/nodes/Node.js
var require_Node = __commonJS({
  "node_modules/yaml/dist/nodes/Node.js"(exports2) {
    "use strict";
    var applyReviver = require_applyReviver();
    var identity = require_identity();
    var toJS = require_toJS();
    var NodeBase = class {
      constructor(type) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: type });
      }
      /** Create a copy of this node.  */
      clone() {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** A plain JavaScript representation of this node. */
      toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        if (!identity.isDocument(doc))
          throw new TypeError("A document argument is required");
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc,
          keep: true,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this, "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
    };
    exports2.NodeBase = NodeBase;
  }
});

// node_modules/yaml/dist/nodes/Alias.js
var require_Alias = __commonJS({
  "node_modules/yaml/dist/nodes/Alias.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var visit = require_visit();
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var Alias = class extends Node.NodeBase {
      constructor(source) {
        super(identity.ALIAS);
        this.source = source;
        Object.defineProperty(this, "tag", {
          set() {
            throw new Error("Alias nodes cannot have tags");
          }
        });
      }
      /**
       * Resolve the value of this alias within `doc`, finding the last
       * instance of the `source` anchor before this node.
       */
      resolve(doc, ctx) {
        if (ctx?.maxAliasCount === 0)
          throw new ReferenceError("Alias resolution is disabled");
        let nodes;
        if (ctx?.aliasResolveCache) {
          nodes = ctx.aliasResolveCache;
        } else {
          nodes = [];
          visit.visit(doc, {
            Node: (_key, node) => {
              if (identity.isAlias(node) || identity.hasAnchor(node))
                nodes.push(node);
            }
          });
          if (ctx)
            ctx.aliasResolveCache = nodes;
        }
        let found = void 0;
        for (const node of nodes) {
          if (node === this)
            break;
          if (node.anchor === this.source)
            found = node;
        }
        if (found && ctx) {
          const { anchors: anchors2, doc: doc2, maxAliasCount } = ctx;
          let data = anchors2.get(found);
          if (!data) {
            toJS.toJS(found, null, ctx);
            data = anchors2.get(found);
          }
          if (data?.res === void 0) {
            const msg = "This should not happen: Alias anchor was not resolved?";
            throw new ReferenceError(msg);
          }
          if (maxAliasCount >= 0) {
            data.count += 1;
            if (data.aliasCount === 0)
              data.aliasCount = getAliasCount(doc2, found, anchors2);
            if (data.count * data.aliasCount > maxAliasCount) {
              const msg = "Excessive alias count indicates a resource exhaustion attack";
              throw new ReferenceError(msg);
            }
          }
        }
        return found;
      }
      toJSON(_arg, ctx) {
        if (!ctx)
          return { source: this.source };
        const source = this.resolve(ctx.doc, ctx);
        if (!source) {
          const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
          throw new ReferenceError(msg);
        }
        return ctx.anchors.get(source).res;
      }
      toString(ctx, _onComment, _onChompKeep) {
        const src = `*${this.source}`;
        if (ctx) {
          anchors.anchorIsValid(this.source);
          if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
            const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
            throw new Error(msg);
          }
          if (ctx.implicitKey)
            return `${src} `;
        }
        return src;
      }
    };
    function getAliasCount(doc, node, anchors2) {
      if (identity.isAlias(node)) {
        const source = node.resolve(doc);
        const anchor = anchors2 && source && anchors2.get(source);
        return anchor ? anchor.count * anchor.aliasCount : 0;
      } else if (identity.isCollection(node)) {
        let count = 0;
        for (const item of node.items) {
          const c = getAliasCount(doc, item, anchors2);
          if (c > count)
            count = c;
        }
        return count;
      } else if (identity.isPair(node)) {
        const kc = getAliasCount(doc, node.key, anchors2);
        const vc = getAliasCount(doc, node.value, anchors2);
        return Math.max(kc, vc);
      }
      return 1;
    }
    exports2.Alias = Alias;
  }
});

// node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = __commonJS({
  "node_modules/yaml/dist/nodes/Scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Node = require_Node();
    var toJS = require_toJS();
    var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
    var Scalar = class extends Node.NodeBase {
      constructor(value) {
        super(identity.SCALAR);
        this.value = value;
      }
      toJSON(arg, ctx) {
        return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
      }
      toString() {
        return String(this.value);
      }
    };
    Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
    Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
    Scalar.PLAIN = "PLAIN";
    Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
    Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
    exports2.Scalar = Scalar;
    exports2.isScalarValue = isScalarValue;
  }
});

// node_modules/yaml/dist/doc/createNode.js
var require_createNode = __commonJS({
  "node_modules/yaml/dist/doc/createNode.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var defaultTagPrefix = "tag:yaml.org,2002:";
    function findTagObject(value, tagName, tags) {
      if (tagName) {
        const match = tags.filter((t) => t.tag === tagName);
        const tagObj = match.find((t) => !t.format) ?? match[0];
        if (!tagObj)
          throw new Error(`Tag ${tagName} not found`);
        return tagObj;
      }
      return tags.find((t) => t.identify?.(value) && !t.format);
    }
    function createNode(value, tagName, ctx) {
      if (identity.isDocument(value))
        value = value.contents;
      if (identity.isNode(value))
        return value;
      if (identity.isPair(value)) {
        const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
        map.items.push(value);
        return map;
      }
      if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) {
        value = value.valueOf();
      }
      const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
      let ref = void 0;
      if (aliasDuplicateObjects && value && typeof value === "object") {
        ref = sourceObjects.get(value);
        if (ref) {
          ref.anchor ?? (ref.anchor = onAnchor(value));
          return new Alias.Alias(ref.anchor);
        } else {
          ref = { anchor: null, node: null };
          sourceObjects.set(value, ref);
        }
      }
      if (tagName?.startsWith("!!"))
        tagName = defaultTagPrefix + tagName.slice(2);
      let tagObj = findTagObject(value, tagName, schema.tags);
      if (!tagObj) {
        if (value && typeof value.toJSON === "function") {
          value = value.toJSON();
        }
        if (!value || typeof value !== "object") {
          const node2 = new Scalar.Scalar(value);
          if (ref)
            ref.node = node2;
          return node2;
        }
        tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
      }
      if (onTagObj) {
        onTagObj(tagObj);
        delete ctx.onTagObj;
      }
      const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
      if (tagName)
        node.tag = tagName;
      else if (!tagObj.default)
        node.tag = tagObj.tag;
      if (ref)
        ref.node = node;
      return node;
    }
    exports2.createNode = createNode;
  }
});

// node_modules/yaml/dist/nodes/Collection.js
var require_Collection = __commonJS({
  "node_modules/yaml/dist/nodes/Collection.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var identity = require_identity();
    var Node = require_Node();
    function collectionFromPath(schema, path, value) {
      let v = value;
      for (let i = path.length - 1; i >= 0; --i) {
        const k = path[i];
        if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
          const a = [];
          a[k] = v;
          v = a;
        } else {
          v = /* @__PURE__ */ new Map([[k, v]]);
        }
      }
      return createNode.createNode(v, void 0, {
        aliasDuplicateObjects: false,
        keepUndefined: false,
        onAnchor: () => {
          throw new Error("This should not happen, please report a bug.");
        },
        schema,
        sourceObjects: /* @__PURE__ */ new Map()
      });
    }
    var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
    var Collection = class extends Node.NodeBase {
      constructor(type, schema) {
        super(type);
        Object.defineProperty(this, "schema", {
          value: schema,
          configurable: true,
          enumerable: false,
          writable: true
        });
      }
      /**
       * Create a copy of this collection.
       *
       * @param schema - If defined, overwrites the original's schema
       */
      clone(schema) {
        const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
        if (schema)
          copy.schema = schema;
        copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /**
       * Adds a value to the collection. For `!!map` and `!!omap` the value must
       * be a Pair instance or a `{ key, value }` object, which may not have a key
       * that already exists in the map.
       */
      addIn(path, value) {
        if (isEmptyPath(path))
          this.add(value);
        else {
          const [key, ...rest] = path;
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.addIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
      /**
       * Removes a value from the collection.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.delete(key);
        const node = this.get(key, true);
        if (identity.isCollection(node))
          return node.deleteIn(rest);
        else
          throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        const [key, ...rest] = path;
        const node = this.get(key, true);
        if (rest.length === 0)
          return !keepScalar && identity.isScalar(node) ? node.value : node;
        else
          return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
      }
      hasAllNullValues(allowScalar) {
        return this.items.every((node) => {
          if (!identity.isPair(node))
            return false;
          const n = node.value;
          return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
        });
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       */
      hasIn(path) {
        const [key, ...rest] = path;
        if (rest.length === 0)
          return this.has(key);
        const node = this.get(key, true);
        return identity.isCollection(node) ? node.hasIn(rest) : false;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        const [key, ...rest] = path;
        if (rest.length === 0) {
          this.set(key, value);
        } else {
          const node = this.get(key, true);
          if (identity.isCollection(node))
            node.setIn(rest, value);
          else if (node === void 0 && this.schema)
            this.set(key, collectionFromPath(this.schema, rest, value));
          else
            throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
        }
      }
    };
    exports2.Collection = Collection;
    exports2.collectionFromPath = collectionFromPath;
    exports2.isEmptyPath = isEmptyPath;
  }
});

// node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyComment.js"(exports2) {
    "use strict";
    var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
    function indentComment(comment, indent) {
      if (/^\n+$/.test(comment))
        return comment.substring(1);
      return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
    }
    var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
    exports2.indentComment = indentComment;
    exports2.lineComment = lineComment;
    exports2.stringifyComment = stringifyComment;
  }
});

// node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = __commonJS({
  "node_modules/yaml/dist/stringify/foldFlowLines.js"(exports2) {
    "use strict";
    var FOLD_FLOW = "flow";
    var FOLD_BLOCK = "block";
    var FOLD_QUOTED = "quoted";
    function foldFlowLines(text2, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
      if (!lineWidth || lineWidth < 0)
        return text2;
      if (lineWidth < minContentWidth)
        minContentWidth = 0;
      const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
      if (text2.length <= endStep)
        return text2;
      const folds = [];
      const escapedFolds = {};
      let end = lineWidth - indent.length;
      if (typeof indentAtStart === "number") {
        if (indentAtStart > lineWidth - Math.max(2, minContentWidth))
          folds.push(0);
        else
          end = lineWidth - indentAtStart;
      }
      let split = void 0;
      let prev = void 0;
      let overflow = false;
      let i = -1;
      let escStart = -1;
      let escEnd = -1;
      if (mode === FOLD_BLOCK) {
        i = consumeMoreIndentedLines(text2, i, indent.length);
        if (i !== -1)
          end = i + endStep;
      }
      for (let ch; ch = text2[i += 1]; ) {
        if (mode === FOLD_QUOTED && ch === "\\") {
          escStart = i;
          switch (text2[i + 1]) {
            case "x":
              i += 3;
              break;
            case "u":
              i += 5;
              break;
            case "U":
              i += 9;
              break;
            default:
              i += 1;
          }
          escEnd = i;
        }
        if (ch === "\n") {
          if (mode === FOLD_BLOCK)
            i = consumeMoreIndentedLines(text2, i, indent.length);
          end = i + indent.length + endStep;
          split = void 0;
        } else {
          if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
            const next = text2[i + 1];
            if (next && next !== " " && next !== "\n" && next !== "	")
              split = i;
          }
          if (i >= end) {
            if (split) {
              folds.push(split);
              end = split + endStep;
              split = void 0;
            } else if (mode === FOLD_QUOTED) {
              while (prev === " " || prev === "	") {
                prev = ch;
                ch = text2[i += 1];
                overflow = true;
              }
              const j = i > escEnd + 1 ? i - 2 : escStart - 1;
              if (escapedFolds[j])
                return text2;
              folds.push(j);
              escapedFolds[j] = true;
              end = j + endStep;
              split = void 0;
            } else {
              overflow = true;
            }
          }
        }
        prev = ch;
      }
      if (overflow && onOverflow)
        onOverflow();
      if (folds.length === 0)
        return text2;
      if (onFold)
        onFold();
      let res = text2.slice(0, folds[0]);
      for (let i2 = 0; i2 < folds.length; ++i2) {
        const fold = folds[i2];
        const end2 = folds[i2 + 1] || text2.length;
        if (fold === 0)
          res = `
${indent}${text2.slice(0, end2)}`;
        else {
          if (mode === FOLD_QUOTED && escapedFolds[fold])
            res += `${text2[fold]}\\`;
          res += `
${indent}${text2.slice(fold + 1, end2)}`;
        }
      }
      return res;
    }
    function consumeMoreIndentedLines(text2, i, indent) {
      let end = i;
      let start = i + 1;
      let ch = text2[start];
      while (ch === " " || ch === "	") {
        if (i < start + indent) {
          ch = text2[++i];
        } else {
          do {
            ch = text2[++i];
          } while (ch && ch !== "\n");
          end = i;
          start = i + 1;
          ch = text2[start];
        }
      }
      return end;
    }
    exports2.FOLD_BLOCK = FOLD_BLOCK;
    exports2.FOLD_FLOW = FOLD_FLOW;
    exports2.FOLD_QUOTED = FOLD_QUOTED;
    exports2.foldFlowLines = foldFlowLines;
  }
});

// node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyString.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var foldFlowLines = require_foldFlowLines();
    var getFoldOptions = (ctx, isBlock) => ({
      indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
      lineWidth: ctx.options.lineWidth,
      minContentWidth: ctx.options.minContentWidth
    });
    var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
    function lineLengthOverLimit(str, lineWidth, indentLength) {
      if (!lineWidth || lineWidth < 0)
        return false;
      const limit = lineWidth - indentLength;
      const strLen = str.length;
      if (strLen <= limit)
        return false;
      for (let i = 0, start = 0; i < strLen; ++i) {
        if (str[i] === "\n") {
          if (i - start > limit)
            return true;
          start = i + 1;
          if (strLen - start <= limit)
            return false;
        }
      }
      return true;
    }
    function doubleQuotedString(value, ctx) {
      const json = JSON.stringify(value);
      if (ctx.options.doubleQuotedAsJSON)
        return json;
      const { implicitKey } = ctx;
      const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      let str = "";
      let start = 0;
      for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
        if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
          str += json.slice(start, i) + "\\ ";
          i += 1;
          start = i;
          ch = "\\";
        }
        if (ch === "\\")
          switch (json[i + 1]) {
            case "u":
              {
                str += json.slice(start, i);
                const code = json.substr(i + 2, 4);
                switch (code) {
                  case "0000":
                    str += "\\0";
                    break;
                  case "0007":
                    str += "\\a";
                    break;
                  case "000b":
                    str += "\\v";
                    break;
                  case "001b":
                    str += "\\e";
                    break;
                  case "0085":
                    str += "\\N";
                    break;
                  case "00a0":
                    str += "\\_";
                    break;
                  case "2028":
                    str += "\\L";
                    break;
                  case "2029":
                    str += "\\P";
                    break;
                  default:
                    if (code.substr(0, 2) === "00")
                      str += "\\x" + code.substr(2);
                    else
                      str += json.substr(i, 6);
                }
                i += 5;
                start = i + 1;
              }
              break;
            case "n":
              if (implicitKey || json[i + 2] === '"' || json.length < minMultiLineLength) {
                i += 1;
              } else {
                str += json.slice(start, i) + "\n\n";
                while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== '"') {
                  str += "\n";
                  i += 2;
                }
                str += indent;
                if (json[i + 2] === " ")
                  str += "\\";
                i += 1;
                start = i + 1;
              }
              break;
            default:
              i += 1;
          }
      }
      str = start ? str + json.slice(start) : json;
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
    }
    function singleQuotedString(value, ctx) {
      if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value))
        return doubleQuotedString(value, ctx);
      const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
      const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&
${indent}`) + "'";
      return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function quotedString(value, ctx) {
      const { singleQuote } = ctx.options;
      let qs;
      if (singleQuote === false)
        qs = doubleQuotedString;
      else {
        const hasDouble = value.includes('"');
        const hasSingle = value.includes("'");
        if (hasDouble && !hasSingle)
          qs = singleQuotedString;
        else if (hasSingle && !hasDouble)
          qs = doubleQuotedString;
        else
          qs = singleQuote ? singleQuotedString : doubleQuotedString;
      }
      return qs(value, ctx);
    }
    var blockEndNewlines;
    try {
      blockEndNewlines = new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
    } catch {
      blockEndNewlines = /\n+(?!\n|$)/g;
    }
    function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
      const { blockQuote, commentString, lineWidth } = ctx.options;
      if (!blockQuote || /\n[\t ]+$/.test(value)) {
        return quotedString(value, ctx);
      }
      const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
      const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
      if (!value)
        return literal ? "|\n" : ">\n";
      let chomp;
      let endStart;
      for (endStart = value.length; endStart > 0; --endStart) {
        const ch = value[endStart - 1];
        if (ch !== "\n" && ch !== "	" && ch !== " ")
          break;
      }
      let end = value.substring(endStart);
      const endNlPos = end.indexOf("\n");
      if (endNlPos === -1) {
        chomp = "-";
      } else if (value === end || endNlPos !== end.length - 1) {
        chomp = "+";
        if (onChompKeep)
          onChompKeep();
      } else {
        chomp = "";
      }
      if (end) {
        value = value.slice(0, -end.length);
        if (end[end.length - 1] === "\n")
          end = end.slice(0, -1);
        end = end.replace(blockEndNewlines, `$&${indent}`);
      }
      let startWithSpace = false;
      let startEnd;
      let startNlPos = -1;
      for (startEnd = 0; startEnd < value.length; ++startEnd) {
        const ch = value[startEnd];
        if (ch === " ")
          startWithSpace = true;
        else if (ch === "\n")
          startNlPos = startEnd;
        else
          break;
      }
      let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
      if (start) {
        value = value.substring(start.length);
        start = start.replace(/\n+/g, `$&${indent}`);
      }
      const indentSize = indent ? "2" : "1";
      let header = (startWithSpace ? indentSize : "") + chomp;
      if (comment) {
        header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
        if (onComment)
          onComment();
      }
      if (!literal) {
        const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
        let literalFallback = false;
        const foldOptions = getFoldOptions(ctx, true);
        if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) {
          foldOptions.onOverflow = () => {
            literalFallback = true;
          };
        }
        const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
        if (!literalFallback)
          return `>${header}
${indent}${body}`;
      }
      value = value.replace(/\n+/g, `$&${indent}`);
      return `|${header}
${indent}${start}${value}${end}`;
    }
    function plainString(item, ctx, onComment, onChompKeep) {
      const { type, value } = item;
      const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
      if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) {
        return quotedString(value, ctx);
      }
      if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) {
        return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
      }
      if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) {
        return blockString(item, ctx, onComment, onChompKeep);
      }
      if (containsDocumentMarker(value)) {
        if (indent === "") {
          ctx.forceBlockIndent = true;
          return blockString(item, ctx, onComment, onChompKeep);
        } else if (implicitKey && indent === indentStep) {
          return quotedString(value, ctx);
        }
      }
      const str = value.replace(/\n+/g, `$&
${indent}`);
      if (actualString) {
        const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
        const { compat, tags } = ctx.doc.schema;
        if (tags.some(test) || compat?.some(test))
          return quotedString(value, ctx);
      }
      return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
    }
    function stringifyString(item, ctx, onComment, onChompKeep) {
      const { implicitKey, inFlow } = ctx;
      const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
      let { type } = item;
      if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
        if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value))
          type = Scalar.Scalar.QUOTE_DOUBLE;
      }
      const _stringify = (_type) => {
        switch (_type) {
          case Scalar.Scalar.BLOCK_FOLDED:
          case Scalar.Scalar.BLOCK_LITERAL:
            return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
          case Scalar.Scalar.QUOTE_DOUBLE:
            return doubleQuotedString(ss.value, ctx);
          case Scalar.Scalar.QUOTE_SINGLE:
            return singleQuotedString(ss.value, ctx);
          case Scalar.Scalar.PLAIN:
            return plainString(ss, ctx, onComment, onChompKeep);
          default:
            return null;
        }
      };
      let res = _stringify(type);
      if (res === null) {
        const { defaultKeyType, defaultStringType } = ctx.options;
        const t = implicitKey && defaultKeyType || defaultStringType;
        res = _stringify(t);
        if (res === null)
          throw new Error(`Unsupported default string type ${t}`);
      }
      return res;
    }
    exports2.stringifyString = stringifyString;
  }
});

// node_modules/yaml/dist/stringify/stringify.js
var require_stringify = __commonJS({
  "node_modules/yaml/dist/stringify/stringify.js"(exports2) {
    "use strict";
    var anchors = require_anchors();
    var identity = require_identity();
    var stringifyComment = require_stringifyComment();
    var stringifyString = require_stringifyString();
    function createStringifyContext(doc, options) {
      const opt = Object.assign({
        blockQuote: true,
        commentString: stringifyComment.stringifyComment,
        defaultKeyType: null,
        defaultStringType: "PLAIN",
        directives: null,
        doubleQuotedAsJSON: false,
        doubleQuotedMinMultiLineLength: 40,
        falseStr: "false",
        flowCollectionPadding: true,
        indentSeq: true,
        lineWidth: 80,
        minContentWidth: 20,
        nullStr: "null",
        simpleKeys: false,
        singleQuote: null,
        trailingComma: false,
        trueStr: "true",
        verifyAliasOrder: true
      }, doc.schema.toStringOptions, options);
      let inFlow;
      switch (opt.collectionStyle) {
        case "block":
          inFlow = false;
          break;
        case "flow":
          inFlow = true;
          break;
        default:
          inFlow = null;
      }
      return {
        anchors: /* @__PURE__ */ new Set(),
        doc,
        flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
        indent: "",
        indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
        inFlow,
        options: opt
      };
    }
    function getTagObject(tags, item) {
      if (item.tag) {
        const match = tags.filter((t) => t.tag === item.tag);
        if (match.length > 0)
          return match.find((t) => t.format === item.format) ?? match[0];
      }
      let tagObj = void 0;
      let obj;
      if (identity.isScalar(item)) {
        obj = item.value;
        let match = tags.filter((t) => t.identify?.(obj));
        if (match.length > 1) {
          const testMatch = match.filter((t) => t.test);
          if (testMatch.length > 0)
            match = testMatch;
        }
        tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
      } else {
        obj = item;
        tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
      }
      if (!tagObj) {
        const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
        throw new Error(`Tag not resolved for ${name} value`);
      }
      return tagObj;
    }
    function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
      if (!doc.directives)
        return "";
      const props = [];
      const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
      if (anchor && anchors.anchorIsValid(anchor)) {
        anchors$1.add(anchor);
        props.push(`&${anchor}`);
      }
      const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
      if (tag)
        props.push(doc.directives.tagString(tag));
      return props.join(" ");
    }
    function stringify(item, ctx, onComment, onChompKeep) {
      if (identity.isPair(item))
        return item.toString(ctx, onComment, onChompKeep);
      if (identity.isAlias(item)) {
        if (ctx.doc.directives)
          return item.toString(ctx);
        if (ctx.resolvedAliases?.has(item)) {
          throw new TypeError(`Cannot stringify circular structure without alias nodes`);
        } else {
          if (ctx.resolvedAliases)
            ctx.resolvedAliases.add(item);
          else
            ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
          item = item.resolve(ctx.doc);
        }
      }
      let tagObj = void 0;
      const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
      tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
      const props = stringifyProps(node, tagObj, ctx);
      if (props.length > 0)
        ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
      const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
      if (!props)
        return str;
      return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}
${ctx.indent}${str}`;
    }
    exports2.createStringifyContext = createStringifyContext;
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyPair.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
      const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
      let keyComment = identity.isNode(key) && key.comment || null;
      if (simpleKeys) {
        if (keyComment) {
          throw new Error("With simple keys, key nodes cannot have comments");
        }
        if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") {
          const msg = "With simple keys, collection cannot be used as a key value";
          throw new Error(msg);
        }
      }
      let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
      ctx = Object.assign({}, ctx, {
        allNullValues: false,
        implicitKey: !explicitKey && (simpleKeys || !allNullValues),
        indent: indent + indentStep
      });
      let keyCommentDone = false;
      let chompKeep = false;
      let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
      if (!explicitKey && !ctx.inFlow && str.length > 1024) {
        if (simpleKeys)
          throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
        explicitKey = true;
      }
      if (ctx.inFlow) {
        if (allNullValues || value == null) {
          if (keyCommentDone && onComment)
            onComment();
          return str === "" ? "?" : explicitKey ? `? ${str}` : str;
        }
      } else if (allNullValues && !simpleKeys || value == null && explicitKey) {
        str = `? ${str}`;
        if (keyComment && !keyCommentDone) {
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        } else if (chompKeep && onChompKeep)
          onChompKeep();
        return str;
      }
      if (keyCommentDone)
        keyComment = null;
      if (explicitKey) {
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
        str = `? ${str}
${indent}:`;
      } else {
        str = `${str}:`;
        if (keyComment)
          str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
      }
      let vsb, vcb, valueComment;
      if (identity.isNode(value)) {
        vsb = !!value.spaceBefore;
        vcb = value.commentBefore;
        valueComment = value.comment;
      } else {
        vsb = false;
        vcb = null;
        valueComment = null;
        if (value && typeof value === "object")
          value = doc.createNode(value);
      }
      ctx.implicitKey = false;
      if (!explicitKey && !keyComment && identity.isScalar(value))
        ctx.indentAtStart = str.length + 1;
      chompKeep = false;
      if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) {
        ctx.indent = ctx.indent.substring(2);
      }
      let valueCommentDone = false;
      const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
      let ws = " ";
      if (keyComment || vsb || vcb) {
        ws = vsb ? "\n" : "";
        if (vcb) {
          const cs = commentString(vcb);
          ws += `
${stringifyComment.indentComment(cs, ctx.indent)}`;
        }
        if (valueStr === "" && !ctx.inFlow) {
          if (ws === "\n" && valueComment)
            ws = "\n\n";
        } else {
          ws += `
${ctx.indent}`;
        }
      } else if (!explicitKey && identity.isCollection(value)) {
        const vs0 = valueStr[0];
        const nl0 = valueStr.indexOf("\n");
        const hasNewline = nl0 !== -1;
        const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
        if (hasNewline || !flow) {
          let hasPropsLine = false;
          if (hasNewline && (vs0 === "&" || vs0 === "!")) {
            let sp0 = valueStr.indexOf(" ");
            if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") {
              sp0 = valueStr.indexOf(" ", sp0 + 1);
            }
            if (sp0 === -1 || nl0 < sp0)
              hasPropsLine = true;
          }
          if (!hasPropsLine)
            ws = `
${ctx.indent}`;
        }
      } else if (valueStr === "" || valueStr[0] === "\n") {
        ws = "";
      }
      str += ws + valueStr;
      if (ctx.inFlow) {
        if (valueCommentDone && onComment)
          onComment();
      } else if (valueComment && !valueCommentDone) {
        str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
      } else if (chompKeep && onChompKeep) {
        onChompKeep();
      }
      return str;
    }
    exports2.stringifyPair = stringifyPair;
  }
});

// node_modules/yaml/dist/log.js
var require_log = __commonJS({
  "node_modules/yaml/dist/log.js"(exports2) {
    "use strict";
    var node_process = require("process");
    function debug(logLevel, ...messages) {
      if (logLevel === "debug")
        console.log(...messages);
    }
    function warn(logLevel, warning) {
      if (logLevel === "debug" || logLevel === "warn") {
        if (typeof node_process.emitWarning === "function")
          node_process.emitWarning(warning);
        else
          console.warn(warning);
      }
    }
    exports2.debug = debug;
    exports2.warn = warn;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/merge.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var MERGE_KEY = "<<";
    var merge = {
      identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
      default: "key",
      tag: "tag:yaml.org,2002:merge",
      test: /^<<$/,
      resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), {
        addToJSMap: addMergeToJSMap
      }),
      stringify: () => MERGE_KEY
    };
    var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
    function addMergeToJSMap(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (identity.isSeq(source))
        for (const it of source.items)
          mergeValue(ctx, map, it);
      else if (Array.isArray(source))
        for (const it of source)
          mergeValue(ctx, map, it);
      else
        mergeValue(ctx, map, source);
    }
    function mergeValue(ctx, map, value) {
      const source = resolveAliasValue(ctx, value);
      if (!identity.isMap(source))
        throw new Error("Merge sources must be maps or map aliases");
      const srcMap = source.toJSON(null, ctx, Map);
      for (const [key, value2] of srcMap) {
        if (map instanceof Map) {
          if (!map.has(key))
            map.set(key, value2);
        } else if (map instanceof Set) {
          map.add(key);
        } else if (!Object.prototype.hasOwnProperty.call(map, key)) {
          Object.defineProperty(map, key, {
            value: value2,
            writable: true,
            enumerable: true,
            configurable: true
          });
        }
      }
      return map;
    }
    function resolveAliasValue(ctx, value) {
      return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
    }
    exports2.addMergeToJSMap = addMergeToJSMap;
    exports2.isMergeKey = isMergeKey;
    exports2.merge = merge;
  }
});

// node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = __commonJS({
  "node_modules/yaml/dist/nodes/addPairToJSMap.js"(exports2) {
    "use strict";
    var log = require_log();
    var merge = require_merge();
    var stringify = require_stringify();
    var identity = require_identity();
    var toJS = require_toJS();
    function addPairToJSMap(ctx, map, { key, value }) {
      if (identity.isNode(key) && key.addToJSMap)
        key.addToJSMap(ctx, map, value);
      else if (merge.isMergeKey(ctx, key))
        merge.addMergeToJSMap(ctx, map, value);
      else {
        const jsKey = toJS.toJS(key, "", ctx);
        if (map instanceof Map) {
          map.set(jsKey, toJS.toJS(value, jsKey, ctx));
        } else if (map instanceof Set) {
          map.add(jsKey);
        } else {
          const stringKey = stringifyKey(key, jsKey, ctx);
          const jsValue = toJS.toJS(value, stringKey, ctx);
          if (stringKey in map)
            Object.defineProperty(map, stringKey, {
              value: jsValue,
              writable: true,
              enumerable: true,
              configurable: true
            });
          else
            map[stringKey] = jsValue;
        }
      }
      return map;
    }
    function stringifyKey(key, jsKey, ctx) {
      if (jsKey === null)
        return "";
      if (typeof jsKey !== "object")
        return String(jsKey);
      if (identity.isNode(key) && ctx?.doc) {
        const strCtx = stringify.createStringifyContext(ctx.doc, {});
        strCtx.anchors = /* @__PURE__ */ new Set();
        for (const node of ctx.anchors.keys())
          strCtx.anchors.add(node.anchor);
        strCtx.inFlow = true;
        strCtx.inStringifyKey = true;
        const strKey = key.toString(strCtx);
        if (!ctx.mapKeyWarned) {
          let jsonStr = JSON.stringify(strKey);
          if (jsonStr.length > 40)
            jsonStr = jsonStr.substring(0, 36) + '..."';
          log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
          ctx.mapKeyWarned = true;
        }
        return strKey;
      }
      return JSON.stringify(jsKey);
    }
    exports2.addPairToJSMap = addPairToJSMap;
  }
});

// node_modules/yaml/dist/nodes/Pair.js
var require_Pair = __commonJS({
  "node_modules/yaml/dist/nodes/Pair.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyPair = require_stringifyPair();
    var addPairToJSMap = require_addPairToJSMap();
    var identity = require_identity();
    function createPair(key, value, ctx) {
      const k = createNode.createNode(key, void 0, ctx);
      const v = createNode.createNode(value, void 0, ctx);
      return new Pair(k, v);
    }
    var Pair = class _Pair {
      constructor(key, value = null) {
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
        this.key = key;
        this.value = value;
      }
      clone(schema) {
        let { key, value } = this;
        if (identity.isNode(key))
          key = key.clone(schema);
        if (identity.isNode(value))
          value = value.clone(schema);
        return new _Pair(key, value);
      }
      toJSON(_, ctx) {
        const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        return addPairToJSMap.addPairToJSMap(ctx, pair, this);
      }
      toString(ctx, onComment, onChompKeep) {
        return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
      }
    };
    exports2.Pair = Pair;
    exports2.createPair = createPair;
  }
});

// node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyCollection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyCollection(collection, ctx, options) {
      const flow = ctx.inFlow ?? collection.flow;
      const stringify2 = flow ? stringifyFlowCollection : stringifyBlockCollection;
      return stringify2(collection, ctx, options);
    }
    function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
      const { indent, options: { commentString } } = ctx;
      const itemCtx = Object.assign({}, ctx, { indent: itemIndent, type: null });
      let chompKeep = false;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment2 = null;
        if (identity.isNode(item)) {
          if (!chompKeep && item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
          if (item.comment)
            comment2 = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (!chompKeep && ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
          }
        }
        chompKeep = false;
        let str2 = stringify.stringify(item, itemCtx, () => comment2 = null, () => chompKeep = true);
        if (comment2)
          str2 += stringifyComment.lineComment(str2, itemIndent, commentString(comment2));
        if (chompKeep && comment2)
          chompKeep = false;
        lines.push(blockItemPrefix + str2);
      }
      let str;
      if (lines.length === 0) {
        str = flowChars.start + flowChars.end;
      } else {
        str = lines[0];
        for (let i = 1; i < lines.length; ++i) {
          const line = lines[i];
          str += line ? `
${indent}${line}` : "\n";
        }
      }
      if (comment) {
        str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
        if (onComment)
          onComment();
      } else if (chompKeep && onChompKeep)
        onChompKeep();
      return str;
    }
    function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
      const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
      itemIndent += indentStep;
      const itemCtx = Object.assign({}, ctx, {
        indent: itemIndent,
        inFlow: true,
        type: null
      });
      let reqNewline = false;
      let linesAtValue = 0;
      const lines = [];
      for (let i = 0; i < items.length; ++i) {
        const item = items[i];
        let comment = null;
        if (identity.isNode(item)) {
          if (item.spaceBefore)
            lines.push("");
          addCommentBefore(ctx, lines, item.commentBefore, false);
          if (item.comment)
            comment = item.comment;
        } else if (identity.isPair(item)) {
          const ik = identity.isNode(item.key) ? item.key : null;
          if (ik) {
            if (ik.spaceBefore)
              lines.push("");
            addCommentBefore(ctx, lines, ik.commentBefore, false);
            if (ik.comment)
              reqNewline = true;
          }
          const iv = identity.isNode(item.value) ? item.value : null;
          if (iv) {
            if (iv.comment)
              comment = iv.comment;
            if (iv.commentBefore)
              reqNewline = true;
          } else if (item.value == null && ik?.comment) {
            comment = ik.comment;
          }
        }
        if (comment)
          reqNewline = true;
        let str = stringify.stringify(item, itemCtx, () => comment = null);
        reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
        if (i < items.length - 1) {
          str += ",";
        } else if (ctx.options.trailingComma) {
          if (ctx.options.lineWidth > 0) {
            reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
          }
          if (reqNewline) {
            str += ",";
          }
        }
        if (comment)
          str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
        lines.push(str);
        linesAtValue = lines.length;
      }
      const { start, end } = flowChars;
      if (lines.length === 0) {
        return start + end;
      } else {
        if (!reqNewline) {
          const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
          reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
        }
        if (reqNewline) {
          let str = start;
          for (const line of lines)
            str += line ? `
${indentStep}${indent}${line}` : "\n";
          return `${str}
${indent}${end}`;
        } else {
          return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
        }
      }
    }
    function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
      if (comment && chompKeep)
        comment = comment.replace(/^\n+/, "");
      if (comment) {
        const ic = stringifyComment.indentComment(commentString(comment), indent);
        lines.push(ic.trimStart());
      }
    }
    exports2.stringifyCollection = stringifyCollection;
  }
});

// node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLMap.js"(exports2) {
    "use strict";
    var stringifyCollection = require_stringifyCollection();
    var addPairToJSMap = require_addPairToJSMap();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    function findPair(items, key) {
      const k = identity.isScalar(key) ? key.value : key;
      for (const it of items) {
        if (identity.isPair(it)) {
          if (it.key === key || it.key === k)
            return it;
          if (identity.isScalar(it.key) && it.key.value === k)
            return it;
        }
      }
      return void 0;
    }
    var YAMLMap = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:map";
      }
      constructor(schema) {
        super(identity.MAP, schema);
        this.items = [];
      }
      /**
       * A generic collection parsing method that can be extended
       * to other node classes that inherit from YAMLMap
       */
      static from(schema, obj, ctx) {
        const { keepUndefined, replacer } = ctx;
        const map = new this(schema);
        const add = (key, value) => {
          if (typeof replacer === "function")
            value = replacer.call(obj, key, value);
          else if (Array.isArray(replacer) && !replacer.includes(key))
            return;
          if (value !== void 0 || keepUndefined)
            map.items.push(Pair.createPair(key, value, ctx));
        };
        if (obj instanceof Map) {
          for (const [key, value] of obj)
            add(key, value);
        } else if (obj && typeof obj === "object") {
          for (const key of Object.keys(obj))
            add(key, obj[key]);
        }
        if (typeof schema.sortMapEntries === "function") {
          map.items.sort(schema.sortMapEntries);
        }
        return map;
      }
      /**
       * Adds a value to the collection.
       *
       * @param overwrite - If not set `true`, using a key that is already in the
       *   collection will throw. Otherwise, overwrites the previous value.
       */
      add(pair, overwrite) {
        let _pair;
        if (identity.isPair(pair))
          _pair = pair;
        else if (!pair || typeof pair !== "object" || !("key" in pair)) {
          _pair = new Pair.Pair(pair, pair?.value);
        } else
          _pair = new Pair.Pair(pair.key, pair.value);
        const prev = findPair(this.items, _pair.key);
        const sortEntries = this.schema?.sortMapEntries;
        if (prev) {
          if (!overwrite)
            throw new Error(`Key ${_pair.key} already set`);
          if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value))
            prev.value.value = _pair.value;
          else
            prev.value = _pair.value;
        } else if (sortEntries) {
          const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
          if (i === -1)
            this.items.push(_pair);
          else
            this.items.splice(i, 0, _pair);
        } else {
          this.items.push(_pair);
        }
      }
      delete(key) {
        const it = findPair(this.items, key);
        if (!it)
          return false;
        const del = this.items.splice(this.items.indexOf(it), 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const it = findPair(this.items, key);
        const node = it?.value;
        return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
      }
      has(key) {
        return !!findPair(this.items, key);
      }
      set(key, value) {
        this.add(new Pair.Pair(key, value), true);
      }
      /**
       * @param ctx - Conversion context, originally set in Document#toJS()
       * @param {Class} Type - If set, forces the returned collection type
       * @returns Instance of Type, Map, or Object
       */
      toJSON(_, ctx, Type) {
        const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const item of this.items)
          addPairToJSMap.addPairToJSMap(ctx, map, item);
        return map;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        for (const item of this.items) {
          if (!identity.isPair(item))
            throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
        }
        if (!ctx.allNullValues && this.hasAllNullValues(false))
          ctx = Object.assign({}, ctx, { allNullValues: true });
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "",
          flowChars: { start: "{", end: "}" },
          itemIndent: ctx.indent || "",
          onChompKeep,
          onComment
        });
      }
    };
    exports2.YAMLMap = YAMLMap;
    exports2.findPair = findPair;
  }
});

// node_modules/yaml/dist/schema/common/map.js
var require_map = __commonJS({
  "node_modules/yaml/dist/schema/common/map.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLMap = require_YAMLMap();
    var map = {
      collection: "map",
      default: true,
      nodeClass: YAMLMap.YAMLMap,
      tag: "tag:yaml.org,2002:map",
      resolve(map2, onError) {
        if (!identity.isMap(map2))
          onError("Expected a mapping for this tag");
        return map2;
      },
      createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
    };
    exports2.map = map;
  }
});

// node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = __commonJS({
  "node_modules/yaml/dist/nodes/YAMLSeq.js"(exports2) {
    "use strict";
    var createNode = require_createNode();
    var stringifyCollection = require_stringifyCollection();
    var Collection = require_Collection();
    var identity = require_identity();
    var Scalar = require_Scalar();
    var toJS = require_toJS();
    var YAMLSeq = class extends Collection.Collection {
      static get tagName() {
        return "tag:yaml.org,2002:seq";
      }
      constructor(schema) {
        super(identity.SEQ, schema);
        this.items = [];
      }
      add(value) {
        this.items.push(value);
      }
      /**
       * Removes a value from the collection.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       *
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return false;
        const del = this.items.splice(idx, 1);
        return del.length > 0;
      }
      get(key, keepScalar) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          return void 0;
        const it = this.items[idx];
        return !keepScalar && identity.isScalar(it) ? it.value : it;
      }
      /**
       * Checks if the collection includes a value with the key `key`.
       *
       * `key` must contain a representation of an integer for this to succeed.
       * It may be wrapped in a `Scalar`.
       */
      has(key) {
        const idx = asItemIndex(key);
        return typeof idx === "number" && idx < this.items.length;
      }
      /**
       * Sets a value in this collection. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       *
       * If `key` does not contain a representation of an integer, this will throw.
       * It may be wrapped in a `Scalar`.
       */
      set(key, value) {
        const idx = asItemIndex(key);
        if (typeof idx !== "number")
          throw new Error(`Expected a valid index, not ${key}.`);
        const prev = this.items[idx];
        if (identity.isScalar(prev) && Scalar.isScalarValue(value))
          prev.value = value;
        else
          this.items[idx] = value;
      }
      toJSON(_, ctx) {
        const seq = [];
        if (ctx?.onCreate)
          ctx.onCreate(seq);
        let i = 0;
        for (const item of this.items)
          seq.push(toJS.toJS(item, String(i++), ctx));
        return seq;
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        return stringifyCollection.stringifyCollection(this, ctx, {
          blockItemPrefix: "- ",
          flowChars: { start: "[", end: "]" },
          itemIndent: (ctx.indent || "") + "  ",
          onChompKeep,
          onComment
        });
      }
      static from(schema, obj, ctx) {
        const { replacer } = ctx;
        const seq = new this(schema);
        if (obj && Symbol.iterator in Object(obj)) {
          let i = 0;
          for (let it of obj) {
            if (typeof replacer === "function") {
              const key = obj instanceof Set ? it : String(i++);
              it = replacer.call(obj, key, it);
            }
            seq.items.push(createNode.createNode(it, void 0, ctx));
          }
        }
        return seq;
      }
    };
    function asItemIndex(key) {
      let idx = identity.isScalar(key) ? key.value : key;
      if (idx && typeof idx === "string")
        idx = Number(idx);
      return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
    }
    exports2.YAMLSeq = YAMLSeq;
  }
});

// node_modules/yaml/dist/schema/common/seq.js
var require_seq = __commonJS({
  "node_modules/yaml/dist/schema/common/seq.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var YAMLSeq = require_YAMLSeq();
    var seq = {
      collection: "seq",
      default: true,
      nodeClass: YAMLSeq.YAMLSeq,
      tag: "tag:yaml.org,2002:seq",
      resolve(seq2, onError) {
        if (!identity.isSeq(seq2))
          onError("Expected a sequence for this tag");
        return seq2;
      },
      createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
    };
    exports2.seq = seq;
  }
});

// node_modules/yaml/dist/schema/common/string.js
var require_string = __commonJS({
  "node_modules/yaml/dist/schema/common/string.js"(exports2) {
    "use strict";
    var stringifyString = require_stringifyString();
    var string = {
      identify: (value) => typeof value === "string",
      default: true,
      tag: "tag:yaml.org,2002:str",
      resolve: (str) => str,
      stringify(item, ctx, onComment, onChompKeep) {
        ctx = Object.assign({ actualString: true }, ctx);
        return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
      }
    };
    exports2.string = string;
  }
});

// node_modules/yaml/dist/schema/common/null.js
var require_null = __commonJS({
  "node_modules/yaml/dist/schema/common/null.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var nullTag = {
      identify: (value) => value == null,
      createNode: () => new Scalar.Scalar(null),
      default: true,
      tag: "tag:yaml.org,2002:null",
      test: /^(?:~|[Nn]ull|NULL)?$/,
      resolve: () => new Scalar.Scalar(null),
      stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
    };
    exports2.nullTag = nullTag;
  }
});

// node_modules/yaml/dist/schema/core/bool.js
var require_bool = __commonJS({
  "node_modules/yaml/dist/schema/core/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var boolTag = {
      identify: (value) => typeof value === "boolean",
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
      resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
      stringify({ source, value }, ctx) {
        if (source && boolTag.test.test(source)) {
          const sv = source[0] === "t" || source[0] === "T";
          if (value === sv)
            return source;
        }
        return value ? ctx.options.trueStr : ctx.options.falseStr;
      }
    };
    exports2.boolTag = boolTag;
  }
});

// node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyNumber.js"(exports2) {
    "use strict";
    function stringifyNumber({ format, minFractionDigits, tag, value }) {
      if (typeof value === "bigint")
        return String(value);
      const num = typeof value === "number" ? value : Number(value);
      if (!isFinite(num))
        return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
      let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
      if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
        let i = n.indexOf(".");
        if (i < 0) {
          i = n.length;
          n += ".";
        }
        let d = minFractionDigits - (n.length - i - 1);
        while (d-- > 0)
          n += "0";
      }
      return n;
    }
    exports2.stringifyNumber = stringifyNumber;
  }
});

// node_modules/yaml/dist/schema/core/float.js
var require_float = __commonJS({
  "node_modules/yaml/dist/schema/core/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str));
        const dot = str.indexOf(".");
        if (dot !== -1 && str[str.length - 1] === "0")
          node.minFractionDigits = str.length - dot - 1;
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/core/int.js
var require_int = __commonJS({
  "node_modules/yaml/dist/schema/core/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value) && value >= 0)
        return prefix + value.toString(radix);
      return stringifyNumber.stringifyNumber(node);
    }
    var intOct = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^0o[0-7]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
      stringify: (node) => intStringify(node, 8, "0o")
    };
    var int2 = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: (value) => intIdentify(value) && value >= 0,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^0x[0-9a-fA-F]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int2;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/core/schema.js
var require_schema = __commonJS({
  "node_modules/yaml/dist/schema/core/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int2 = require_int();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.boolTag,
      int2.intOct,
      int2.int,
      int2.intHex,
      float.floatNaN,
      float.floatExp,
      float.float
    ];
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/json/schema.js
var require_schema2 = __commonJS({
  "node_modules/yaml/dist/schema/json/schema.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var map = require_map();
    var seq = require_seq();
    function intIdentify(value) {
      return typeof value === "bigint" || Number.isInteger(value);
    }
    var stringifyJSON = ({ value }) => JSON.stringify(value);
    var jsonScalars = [
      {
        identify: (value) => typeof value === "string",
        default: true,
        tag: "tag:yaml.org,2002:str",
        resolve: (str) => str,
        stringify: stringifyJSON
      },
      {
        identify: (value) => value == null,
        createNode: () => new Scalar.Scalar(null),
        default: true,
        tag: "tag:yaml.org,2002:null",
        test: /^null$/,
        resolve: () => null,
        stringify: stringifyJSON
      },
      {
        identify: (value) => typeof value === "boolean",
        default: true,
        tag: "tag:yaml.org,2002:bool",
        test: /^true$|^false$/,
        resolve: (str) => str === "true",
        stringify: stringifyJSON
      },
      {
        identify: intIdentify,
        default: true,
        tag: "tag:yaml.org,2002:int",
        test: /^-?(?:0|[1-9][0-9]*)$/,
        resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
        stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
      },
      {
        identify: (value) => typeof value === "number",
        default: true,
        tag: "tag:yaml.org,2002:float",
        test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
        resolve: (str) => parseFloat(str),
        stringify: stringifyJSON
      }
    ];
    var jsonError = {
      default: true,
      tag: "",
      test: /^/,
      resolve(str, onError) {
        onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
        return str;
      }
    };
    var schema = [map.map, seq.seq].concat(jsonScalars, jsonError);
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/binary.js"(exports2) {
    "use strict";
    var node_buffer = require("buffer");
    var Scalar = require_Scalar();
    var stringifyString = require_stringifyString();
    var binary = {
      identify: (value) => value instanceof Uint8Array,
      // Buffer inherits from Uint8Array
      default: false,
      tag: "tag:yaml.org,2002:binary",
      /**
       * Returns a Buffer in node and an Uint8Array in browsers
       *
       * To use the resulting buffer as an image, you'll want to do something like:
       *
       *   const blob = new Blob([buffer], { type: 'image/jpeg' })
       *   document.querySelector('#photo').src = URL.createObjectURL(blob)
       */
      resolve(src, onError) {
        if (typeof node_buffer.Buffer === "function") {
          return node_buffer.Buffer.from(src, "base64");
        } else if (typeof atob === "function") {
          const str = atob(src.replace(/[\n\r]/g, ""));
          const buffer = new Uint8Array(str.length);
          for (let i = 0; i < str.length; ++i)
            buffer[i] = str.charCodeAt(i);
          return buffer;
        } else {
          onError("This environment does not support reading binary tags; either Buffer or atob is required");
          return src;
        }
      },
      stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
        if (!value)
          return "";
        const buf = value;
        let str;
        if (typeof node_buffer.Buffer === "function") {
          str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
        } else if (typeof btoa === "function") {
          let s = "";
          for (let i = 0; i < buf.length; ++i)
            s += String.fromCharCode(buf[i]);
          str = btoa(s);
        } else {
          throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
        }
        type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
        if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
          const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
          const n = Math.ceil(str.length / lineWidth);
          const lines = new Array(n);
          for (let i = 0, o = 0; i < n; ++i, o += lineWidth) {
            lines[i] = str.substr(o, lineWidth);
          }
          str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
        }
        return stringifyString.stringifyString({ comment, type, value: str }, ctx, onComment, onChompKeep);
      }
    };
    exports2.binary = binary;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/pairs.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLSeq = require_YAMLSeq();
    function resolvePairs(seq, onError) {
      if (identity.isSeq(seq)) {
        for (let i = 0; i < seq.items.length; ++i) {
          let item = seq.items[i];
          if (identity.isPair(item))
            continue;
          else if (identity.isMap(item)) {
            if (item.items.length > 1)
              onError("Each pair must have its own sequence indicator");
            const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
            if (item.commentBefore)
              pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}
${pair.key.commentBefore}` : item.commentBefore;
            if (item.comment) {
              const cn = pair.value ?? pair.key;
              cn.comment = cn.comment ? `${item.comment}
${cn.comment}` : item.comment;
            }
            item = pair;
          }
          seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
        }
      } else
        onError("Expected a sequence for this tag");
      return seq;
    }
    function createPairs(schema, iterable, ctx) {
      const { replacer } = ctx;
      const pairs2 = new YAMLSeq.YAMLSeq(schema);
      pairs2.tag = "tag:yaml.org,2002:pairs";
      let i = 0;
      if (iterable && Symbol.iterator in Object(iterable))
        for (let it of iterable) {
          if (typeof replacer === "function")
            it = replacer.call(iterable, String(i++), it);
          let key, value;
          if (Array.isArray(it)) {
            if (it.length === 2) {
              key = it[0];
              value = it[1];
            } else
              throw new TypeError(`Expected [key, value] tuple: ${it}`);
          } else if (it && it instanceof Object) {
            const keys = Object.keys(it);
            if (keys.length === 1) {
              key = keys[0];
              value = it[key];
            } else {
              throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
            }
          } else {
            key = it;
          }
          pairs2.items.push(Pair.createPair(key, value, ctx));
        }
      return pairs2;
    }
    var pairs = {
      collection: "seq",
      default: false,
      tag: "tag:yaml.org,2002:pairs",
      resolve: resolvePairs,
      createNode: createPairs
    };
    exports2.createPairs = createPairs;
    exports2.pairs = pairs;
    exports2.resolvePairs = resolvePairs;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/omap.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var toJS = require_toJS();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var pairs = require_pairs();
    var YAMLOMap = class _YAMLOMap extends YAMLSeq.YAMLSeq {
      constructor() {
        super();
        this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
        this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
        this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
        this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
        this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
        this.tag = _YAMLOMap.tag;
      }
      /**
       * If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
       * but TypeScript won't allow widening the signature of a child method.
       */
      toJSON(_, ctx) {
        if (!ctx)
          return super.toJSON(_);
        const map = /* @__PURE__ */ new Map();
        if (ctx?.onCreate)
          ctx.onCreate(map);
        for (const pair of this.items) {
          let key, value;
          if (identity.isPair(pair)) {
            key = toJS.toJS(pair.key, "", ctx);
            value = toJS.toJS(pair.value, key, ctx);
          } else {
            key = toJS.toJS(pair, "", ctx);
          }
          if (map.has(key))
            throw new Error("Ordered maps must not include duplicate keys");
          map.set(key, value);
        }
        return map;
      }
      static from(schema, iterable, ctx) {
        const pairs$1 = pairs.createPairs(schema, iterable, ctx);
        const omap2 = new this();
        omap2.items = pairs$1.items;
        return omap2;
      }
    };
    YAMLOMap.tag = "tag:yaml.org,2002:omap";
    var omap = {
      collection: "seq",
      identify: (value) => value instanceof Map,
      nodeClass: YAMLOMap,
      default: false,
      tag: "tag:yaml.org,2002:omap",
      resolve(seq, onError) {
        const pairs$1 = pairs.resolvePairs(seq, onError);
        const seenKeys = [];
        for (const { key } of pairs$1.items) {
          if (identity.isScalar(key)) {
            if (seenKeys.includes(key.value)) {
              onError(`Ordered maps must not include duplicate keys: ${key.value}`);
            } else {
              seenKeys.push(key.value);
            }
          }
        }
        return Object.assign(new YAMLOMap(), pairs$1);
      },
      createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
    };
    exports2.YAMLOMap = YAMLOMap;
    exports2.omap = omap;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/bool.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function boolStringify({ value, source }, ctx) {
      const boolObj = value ? trueTag : falseTag;
      if (source && boolObj.test.test(source))
        return source;
      return value ? ctx.options.trueStr : ctx.options.falseStr;
    }
    var trueTag = {
      identify: (value) => value === true,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
      resolve: () => new Scalar.Scalar(true),
      stringify: boolStringify
    };
    var falseTag = {
      identify: (value) => value === false,
      default: true,
      tag: "tag:yaml.org,2002:bool",
      test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
      resolve: () => new Scalar.Scalar(false),
      stringify: boolStringify
    };
    exports2.falseTag = falseTag;
    exports2.trueTag = trueTag;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/float.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var stringifyNumber = require_stringifyNumber();
    var floatNaN = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
      resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
      stringify: stringifyNumber.stringifyNumber
    };
    var floatExp = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "EXP",
      test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
      resolve: (str) => parseFloat(str.replace(/_/g, "")),
      stringify(node) {
        const num = Number(node.value);
        return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
      }
    };
    var float = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
      resolve(str) {
        const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
        const dot = str.indexOf(".");
        if (dot !== -1) {
          const f = str.substring(dot + 1).replace(/_/g, "");
          if (f[f.length - 1] === "0")
            node.minFractionDigits = f.length;
        }
        return node;
      },
      stringify: stringifyNumber.stringifyNumber
    };
    exports2.float = float;
    exports2.floatExp = floatExp;
    exports2.floatNaN = floatNaN;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int2 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/int.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
    function intResolve(str, offset, radix, { intAsBigInt }) {
      const sign = str[0];
      if (sign === "-" || sign === "+")
        offset += 1;
      str = str.substring(offset).replace(/_/g, "");
      if (intAsBigInt) {
        switch (radix) {
          case 2:
            str = `0b${str}`;
            break;
          case 8:
            str = `0o${str}`;
            break;
          case 16:
            str = `0x${str}`;
            break;
        }
        const n2 = BigInt(str);
        return sign === "-" ? BigInt(-1) * n2 : n2;
      }
      const n = parseInt(str, radix);
      return sign === "-" ? -1 * n : n;
    }
    function intStringify(node, radix, prefix) {
      const { value } = node;
      if (intIdentify(value)) {
        const str = value.toString(radix);
        return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
      }
      return stringifyNumber.stringifyNumber(node);
    }
    var intBin = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "BIN",
      test: /^[-+]?0b[0-1_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
      stringify: (node) => intStringify(node, 2, "0b")
    };
    var intOct = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "OCT",
      test: /^[-+]?0[0-7_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
      stringify: (node) => intStringify(node, 8, "0")
    };
    var int2 = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      test: /^[-+]?[0-9][0-9_]*$/,
      resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
      stringify: stringifyNumber.stringifyNumber
    };
    var intHex = {
      identify: intIdentify,
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "HEX",
      test: /^[-+]?0x[0-9a-fA-F_]+$/,
      resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
      stringify: (node) => intStringify(node, 16, "0x")
    };
    exports2.int = int2;
    exports2.intBin = intBin;
    exports2.intHex = intHex;
    exports2.intOct = intOct;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/set.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSet = class _YAMLSet extends YAMLMap.YAMLMap {
      constructor(schema) {
        super(schema);
        this.tag = _YAMLSet.tag;
      }
      add(key) {
        let pair;
        if (identity.isPair(key))
          pair = key;
        else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null)
          pair = new Pair.Pair(key.key, null);
        else
          pair = new Pair.Pair(key, null);
        const prev = YAMLMap.findPair(this.items, pair.key);
        if (!prev)
          this.items.push(pair);
      }
      /**
       * If `keepPair` is `true`, returns the Pair matching `key`.
       * Otherwise, returns the value of that Pair's key.
       */
      get(key, keepPair) {
        const pair = YAMLMap.findPair(this.items, key);
        return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
      }
      set(key, value) {
        if (typeof value !== "boolean")
          throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
        const prev = YAMLMap.findPair(this.items, key);
        if (prev && !value) {
          this.items.splice(this.items.indexOf(prev), 1);
        } else if (!prev && value) {
          this.items.push(new Pair.Pair(key));
        }
      }
      toJSON(_, ctx) {
        return super.toJSON(_, ctx, Set);
      }
      toString(ctx, onComment, onChompKeep) {
        if (!ctx)
          return JSON.stringify(this);
        if (this.hasAllNullValues(true))
          return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
        else
          throw new Error("Set items must all have null values");
      }
      static from(schema, iterable, ctx) {
        const { replacer } = ctx;
        const set2 = new this(schema);
        if (iterable && Symbol.iterator in Object(iterable))
          for (let value of iterable) {
            if (typeof replacer === "function")
              value = replacer.call(iterable, value, value);
            set2.items.push(Pair.createPair(value, null, ctx));
          }
        return set2;
      }
    };
    YAMLSet.tag = "tag:yaml.org,2002:set";
    var set = {
      collection: "map",
      identify: (value) => value instanceof Set,
      nodeClass: YAMLSet,
      default: false,
      tag: "tag:yaml.org,2002:set",
      createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
      resolve(map, onError) {
        if (identity.isMap(map)) {
          if (map.hasAllNullValues(true))
            return Object.assign(new YAMLSet(), map);
          else
            onError("Set items must all have null values");
        } else
          onError("Expected a mapping for this tag");
        return map;
      }
    };
    exports2.YAMLSet = YAMLSet;
    exports2.set = set;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/timestamp.js"(exports2) {
    "use strict";
    var stringifyNumber = require_stringifyNumber();
    function parseSexagesimal(str, asBigInt) {
      const sign = str[0];
      const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
      const num = (n) => asBigInt ? BigInt(n) : Number(n);
      const res = parts.replace(/_/g, "").split(":").reduce((res2, p) => res2 * num(60) + num(p), num(0));
      return sign === "-" ? num(-1) * res : res;
    }
    function stringifySexagesimal(node) {
      let { value } = node;
      let num = (n) => n;
      if (typeof value === "bigint")
        num = (n) => BigInt(n);
      else if (isNaN(value) || !isFinite(value))
        return stringifyNumber.stringifyNumber(node);
      let sign = "";
      if (value < 0) {
        sign = "-";
        value *= num(-1);
      }
      const _60 = num(60);
      const parts = [value % _60];
      if (value < 60) {
        parts.unshift(0);
      } else {
        value = (value - parts[0]) / _60;
        parts.unshift(value % _60);
        if (value >= 60) {
          value = (value - parts[0]) / _60;
          parts.unshift(value);
        }
      }
      return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
    }
    var intTime = {
      identify: (value) => typeof value === "bigint" || Number.isInteger(value),
      default: true,
      tag: "tag:yaml.org,2002:int",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
      resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
      stringify: stringifySexagesimal
    };
    var floatTime = {
      identify: (value) => typeof value === "number",
      default: true,
      tag: "tag:yaml.org,2002:float",
      format: "TIME",
      test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
      resolve: (str) => parseSexagesimal(str, false),
      stringify: stringifySexagesimal
    };
    var timestamp = {
      identify: (value) => value instanceof Date,
      default: true,
      tag: "tag:yaml.org,2002:timestamp",
      // If the time zone is omitted, the timestamp is assumed to be specified in UTC. The time part
      // may be omitted altogether, resulting in a date format. In such a case, the time part is
      // assumed to be 00:00:00Z (start of day, UTC).
      test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
      resolve(str) {
        const match = str.match(timestamp.test);
        if (!match)
          throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
        const [, year, month, day2, hour, minute, second] = match.map(Number);
        const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
        let date = Date.UTC(year, month - 1, day2, hour || 0, minute || 0, second || 0, millisec);
        const tz = match[8];
        if (tz && tz !== "Z") {
          let d = parseSexagesimal(tz, false);
          if (Math.abs(d) < 30)
            d *= 60;
          date -= 6e4 * d;
        }
        return new Date(date);
      },
      stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
    };
    exports2.floatTime = floatTime;
    exports2.intTime = intTime;
    exports2.timestamp = timestamp;
  }
});

// node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema3 = __commonJS({
  "node_modules/yaml/dist/schema/yaml-1.1/schema.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var binary = require_binary();
    var bool = require_bool2();
    var float = require_float2();
    var int2 = require_int2();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var set = require_set();
    var timestamp = require_timestamp();
    var schema = [
      map.map,
      seq.seq,
      string.string,
      _null.nullTag,
      bool.trueTag,
      bool.falseTag,
      int2.intBin,
      int2.intOct,
      int2.int,
      int2.intHex,
      float.floatNaN,
      float.floatExp,
      float.float,
      binary.binary,
      merge.merge,
      omap.omap,
      pairs.pairs,
      set.set,
      timestamp.intTime,
      timestamp.floatTime,
      timestamp.timestamp
    ];
    exports2.schema = schema;
  }
});

// node_modules/yaml/dist/schema/tags.js
var require_tags = __commonJS({
  "node_modules/yaml/dist/schema/tags.js"(exports2) {
    "use strict";
    var map = require_map();
    var _null = require_null();
    var seq = require_seq();
    var string = require_string();
    var bool = require_bool();
    var float = require_float();
    var int2 = require_int();
    var schema = require_schema();
    var schema$1 = require_schema2();
    var binary = require_binary();
    var merge = require_merge();
    var omap = require_omap();
    var pairs = require_pairs();
    var schema$2 = require_schema3();
    var set = require_set();
    var timestamp = require_timestamp();
    var schemas = /* @__PURE__ */ new Map([
      ["core", schema.schema],
      ["failsafe", [map.map, seq.seq, string.string]],
      ["json", schema$1.schema],
      ["yaml11", schema$2.schema],
      ["yaml-1.1", schema$2.schema]
    ]);
    var tagsByName = {
      binary: binary.binary,
      bool: bool.boolTag,
      float: float.float,
      floatExp: float.floatExp,
      floatNaN: float.floatNaN,
      floatTime: timestamp.floatTime,
      int: int2.int,
      intHex: int2.intHex,
      intOct: int2.intOct,
      intTime: timestamp.intTime,
      map: map.map,
      merge: merge.merge,
      null: _null.nullTag,
      omap: omap.omap,
      pairs: pairs.pairs,
      seq: seq.seq,
      set: set.set,
      timestamp: timestamp.timestamp
    };
    var coreKnownTags = {
      "tag:yaml.org,2002:binary": binary.binary,
      "tag:yaml.org,2002:merge": merge.merge,
      "tag:yaml.org,2002:omap": omap.omap,
      "tag:yaml.org,2002:pairs": pairs.pairs,
      "tag:yaml.org,2002:set": set.set,
      "tag:yaml.org,2002:timestamp": timestamp.timestamp
    };
    function getTags(customTags, schemaName, addMergeTag) {
      const schemaTags = schemas.get(schemaName);
      if (schemaTags && !customTags) {
        return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
      }
      let tags = schemaTags;
      if (!tags) {
        if (Array.isArray(customTags))
          tags = [];
        else {
          const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
        }
      }
      if (Array.isArray(customTags)) {
        for (const tag of customTags)
          tags = tags.concat(tag);
      } else if (typeof customTags === "function") {
        tags = customTags(tags.slice());
      }
      if (addMergeTag)
        tags = tags.concat(merge.merge);
      return tags.reduce((tags2, tag) => {
        const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
        if (!tagObj) {
          const tagName = JSON.stringify(tag);
          const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
          throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
        }
        if (!tags2.includes(tagObj))
          tags2.push(tagObj);
        return tags2;
      }, []);
    }
    exports2.coreKnownTags = coreKnownTags;
    exports2.getTags = getTags;
  }
});

// node_modules/yaml/dist/schema/Schema.js
var require_Schema = __commonJS({
  "node_modules/yaml/dist/schema/Schema.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var map = require_map();
    var seq = require_seq();
    var string = require_string();
    var tags = require_tags();
    var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    var Schema = class _Schema {
      constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
        this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
        this.name = typeof schema === "string" && schema || "core";
        this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
        this.tags = tags.getTags(customTags, this.name, merge);
        this.toStringOptions = toStringDefaults ?? null;
        Object.defineProperty(this, identity.MAP, { value: map.map });
        Object.defineProperty(this, identity.SCALAR, { value: string.string });
        Object.defineProperty(this, identity.SEQ, { value: seq.seq });
        this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
      }
      clone() {
        const copy = Object.create(_Schema.prototype, Object.getOwnPropertyDescriptors(this));
        copy.tags = this.tags.slice();
        return copy;
      }
    };
    exports2.Schema = Schema;
  }
});

// node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = __commonJS({
  "node_modules/yaml/dist/stringify/stringifyDocument.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var stringify = require_stringify();
    var stringifyComment = require_stringifyComment();
    function stringifyDocument(doc, options) {
      const lines = [];
      let hasDirectives = options.directives === true;
      if (options.directives !== false && doc.directives) {
        const dir = doc.directives.toString(doc);
        if (dir) {
          lines.push(dir);
          hasDirectives = true;
        } else if (doc.directives.docStart)
          hasDirectives = true;
      }
      if (hasDirectives)
        lines.push("---");
      const ctx = stringify.createStringifyContext(doc, options);
      const { commentString } = ctx.options;
      if (doc.commentBefore) {
        if (lines.length !== 1)
          lines.unshift("");
        const cs = commentString(doc.commentBefore);
        lines.unshift(stringifyComment.indentComment(cs, ""));
      }
      let chompKeep = false;
      let contentComment = null;
      if (doc.contents) {
        if (identity.isNode(doc.contents)) {
          if (doc.contents.spaceBefore && hasDirectives)
            lines.push("");
          if (doc.contents.commentBefore) {
            const cs = commentString(doc.contents.commentBefore);
            lines.push(stringifyComment.indentComment(cs, ""));
          }
          ctx.forceBlockIndent = !!doc.comment;
          contentComment = doc.contents.comment;
        }
        const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
        let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
        if (contentComment)
          body += stringifyComment.lineComment(body, "", commentString(contentComment));
        if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") {
          lines[lines.length - 1] = `--- ${body}`;
        } else
          lines.push(body);
      } else {
        lines.push(stringify.stringify(doc.contents, ctx));
      }
      if (doc.directives?.docEnd) {
        if (doc.comment) {
          const cs = commentString(doc.comment);
          if (cs.includes("\n")) {
            lines.push("...");
            lines.push(stringifyComment.indentComment(cs, ""));
          } else {
            lines.push(`... ${cs}`);
          }
        } else {
          lines.push("...");
        }
      } else {
        let dc = doc.comment;
        if (dc && chompKeep)
          dc = dc.replace(/^\n+/, "");
        if (dc) {
          if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "")
            lines.push("");
          lines.push(stringifyComment.indentComment(commentString(dc), ""));
        }
      }
      return lines.join("\n") + "\n";
    }
    exports2.stringifyDocument = stringifyDocument;
  }
});

// node_modules/yaml/dist/doc/Document.js
var require_Document = __commonJS({
  "node_modules/yaml/dist/doc/Document.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var Collection = require_Collection();
    var identity = require_identity();
    var Pair = require_Pair();
    var toJS = require_toJS();
    var Schema = require_Schema();
    var stringifyDocument = require_stringifyDocument();
    var anchors = require_anchors();
    var applyReviver = require_applyReviver();
    var createNode = require_createNode();
    var directives = require_directives();
    var Document = class _Document {
      constructor(value, replacer, options) {
        this.commentBefore = null;
        this.comment = null;
        this.errors = [];
        this.warnings = [];
        Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
        let _replacer = null;
        if (typeof replacer === "function" || Array.isArray(replacer)) {
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const opt = Object.assign({
          intAsBigInt: false,
          keepSourceTokens: false,
          logLevel: "warn",
          prettyErrors: true,
          strict: true,
          stringKeys: false,
          uniqueKeys: true,
          version: "1.2"
        }, options);
        this.options = opt;
        let { version } = opt;
        if (options?._directives) {
          this.directives = options._directives.atDocument();
          if (this.directives.yaml.explicit)
            version = this.directives.yaml.version;
        } else
          this.directives = new directives.Directives({ version });
        this.setSchema(version, options);
        this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
      }
      /**
       * Create a deep copy of this Document and its contents.
       *
       * Custom Node values that inherit from `Object` still refer to their original instances.
       */
      clone() {
        const copy = Object.create(_Document.prototype, {
          [identity.NODE_TYPE]: { value: identity.DOC }
        });
        copy.commentBefore = this.commentBefore;
        copy.comment = this.comment;
        copy.errors = this.errors.slice();
        copy.warnings = this.warnings.slice();
        copy.options = Object.assign({}, this.options);
        if (this.directives)
          copy.directives = this.directives.clone();
        copy.schema = this.schema.clone();
        copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
        if (this.range)
          copy.range = this.range.slice();
        return copy;
      }
      /** Adds a value to the document. */
      add(value) {
        if (assertCollection(this.contents))
          this.contents.add(value);
      }
      /** Adds a value to the document. */
      addIn(path, value) {
        if (assertCollection(this.contents))
          this.contents.addIn(path, value);
      }
      /**
       * Create a new `Alias` node, ensuring that the target `node` has the required anchor.
       *
       * If `node` already has an anchor, `name` is ignored.
       * Otherwise, the `node.anchor` value will be set to `name`,
       * or if an anchor with that name is already present in the document,
       * `name` will be used as a prefix for a new unique anchor.
       * If `name` is undefined, the generated anchor will use 'a' as a prefix.
       */
      createAlias(node, name) {
        if (!node.anchor) {
          const prev = anchors.anchorNames(this);
          node.anchor = // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
        }
        return new Alias.Alias(node.anchor);
      }
      createNode(value, replacer, options) {
        let _replacer = void 0;
        if (typeof replacer === "function") {
          value = replacer.call({ "": value }, "", value);
          _replacer = replacer;
        } else if (Array.isArray(replacer)) {
          const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
          const asStr = replacer.filter(keyToStr).map(String);
          if (asStr.length > 0)
            replacer = replacer.concat(asStr);
          _replacer = replacer;
        } else if (options === void 0 && replacer) {
          options = replacer;
          replacer = void 0;
        }
        const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
        const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(
          this,
          // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
          anchorPrefix || "a"
        );
        const ctx = {
          aliasDuplicateObjects: aliasDuplicateObjects ?? true,
          keepUndefined: keepUndefined ?? false,
          onAnchor,
          onTagObj,
          replacer: _replacer,
          schema: this.schema,
          sourceObjects
        };
        const node = createNode.createNode(value, tag, ctx);
        if (flow && identity.isCollection(node))
          node.flow = true;
        setAnchors();
        return node;
      }
      /**
       * Convert a key and a value into a `Pair` using the current schema,
       * recursively wrapping all values as `Scalar` or `Collection` nodes.
       */
      createPair(key, value, options = {}) {
        const k = this.createNode(key, null, options);
        const v = this.createNode(value, null, options);
        return new Pair.Pair(k, v);
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      delete(key) {
        return assertCollection(this.contents) ? this.contents.delete(key) : false;
      }
      /**
       * Removes a value from the document.
       * @returns `true` if the item was found and removed.
       */
      deleteIn(path) {
        if (Collection.isEmptyPath(path)) {
          if (this.contents == null)
            return false;
          this.contents = null;
          return true;
        }
        return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
      }
      /**
       * Returns item at `key`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      get(key, keepScalar) {
        return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
      }
      /**
       * Returns item at `path`, or `undefined` if not found. By default unwraps
       * scalar values from their surrounding node; to disable set `keepScalar` to
       * `true` (collections are always returned intact).
       */
      getIn(path, keepScalar) {
        if (Collection.isEmptyPath(path))
          return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
        return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
      }
      /**
       * Checks if the document includes a value with the key `key`.
       */
      has(key) {
        return identity.isCollection(this.contents) ? this.contents.has(key) : false;
      }
      /**
       * Checks if the document includes a value at `path`.
       */
      hasIn(path) {
        if (Collection.isEmptyPath(path))
          return this.contents !== void 0;
        return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      set(key, value) {
        if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, [key], value);
        } else if (assertCollection(this.contents)) {
          this.contents.set(key, value);
        }
      }
      /**
       * Sets a value in this document. For `!!set`, `value` needs to be a
       * boolean to add/remove the item from the set.
       */
      setIn(path, value) {
        if (Collection.isEmptyPath(path)) {
          this.contents = value;
        } else if (this.contents == null) {
          this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
        } else if (assertCollection(this.contents)) {
          this.contents.setIn(path, value);
        }
      }
      /**
       * Change the YAML version and schema used by the document.
       * A `null` version disables support for directives, explicit tags, anchors, and aliases.
       * It also requires the `schema` option to be given as a `Schema` instance value.
       *
       * Overrides all previously set schema options.
       */
      setSchema(version, options = {}) {
        if (typeof version === "number")
          version = String(version);
        let opt;
        switch (version) {
          case "1.1":
            if (this.directives)
              this.directives.yaml.version = "1.1";
            else
              this.directives = new directives.Directives({ version: "1.1" });
            opt = { resolveKnownTags: false, schema: "yaml-1.1" };
            break;
          case "1.2":
          case "next":
            if (this.directives)
              this.directives.yaml.version = version;
            else
              this.directives = new directives.Directives({ version });
            opt = { resolveKnownTags: true, schema: "core" };
            break;
          case null:
            if (this.directives)
              delete this.directives;
            opt = null;
            break;
          default: {
            const sv = JSON.stringify(version);
            throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
          }
        }
        if (options.schema instanceof Object)
          this.schema = options.schema;
        else if (opt)
          this.schema = new Schema.Schema(Object.assign(opt, options));
        else
          throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
      }
      // json & jsonArg are only used from toJSON()
      toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
        const ctx = {
          anchors: /* @__PURE__ */ new Map(),
          doc: this,
          keep: !json,
          mapAsMap: mapAsMap === true,
          mapKeyWarned: false,
          maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
        };
        const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
        if (typeof onAnchor === "function")
          for (const { count, res: res2 } of ctx.anchors.values())
            onAnchor(res2, count);
        return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
      }
      /**
       * A JSON representation of the document `contents`.
       *
       * @param jsonArg Used by `JSON.stringify` to indicate the array index or
       *   property name.
       */
      toJSON(jsonArg, onAnchor) {
        return this.toJS({ json: true, jsonArg, mapAsMap: false, onAnchor });
      }
      /** A YAML representation of the document. */
      toString(options = {}) {
        if (this.errors.length > 0)
          throw new Error("Document with errors cannot be stringified");
        if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
          const s = JSON.stringify(options.indent);
          throw new Error(`"indent" option must be a positive integer, not ${s}`);
        }
        return stringifyDocument.stringifyDocument(this, options);
      }
    };
    function assertCollection(contents) {
      if (identity.isCollection(contents))
        return true;
      throw new Error("Expected a YAML collection as document contents");
    }
    exports2.Document = Document;
  }
});

// node_modules/yaml/dist/errors.js
var require_errors = __commonJS({
  "node_modules/yaml/dist/errors.js"(exports2) {
    "use strict";
    var YAMLError = class extends Error {
      constructor(name, pos, code, message) {
        super();
        this.name = name;
        this.code = code;
        this.message = message;
        this.pos = pos;
      }
    };
    var YAMLParseError = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLParseError", pos, code, message);
      }
    };
    var YAMLWarning = class extends YAMLError {
      constructor(pos, code, message) {
        super("YAMLWarning", pos, code, message);
      }
    };
    var prettifyError = (src, lc) => (error) => {
      if (error.pos[0] === -1)
        return;
      error.linePos = error.pos.map((pos) => lc.linePos(pos));
      const { line, col } = error.linePos[0];
      error.message += ` at line ${line}, column ${col}`;
      let ci = col - 1;
      let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
      if (ci >= 60 && lineStr.length > 80) {
        const trimStart = Math.min(ci - 39, lineStr.length - 79);
        lineStr = "\u2026" + lineStr.substring(trimStart);
        ci -= trimStart - 1;
      }
      if (lineStr.length > 80)
        lineStr = lineStr.substring(0, 79) + "\u2026";
      if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
        let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
        if (prev.length > 80)
          prev = prev.substring(0, 79) + "\u2026\n";
        lineStr = prev + lineStr;
      }
      if (/[^ ]/.test(lineStr)) {
        let count = 1;
        const end = error.linePos[1];
        if (end?.line === line && end.col > col) {
          count = Math.max(1, Math.min(end.col - col, 80 - ci));
        }
        const pointer = " ".repeat(ci) + "^".repeat(count);
        error.message += `:

${lineStr}
${pointer}
`;
      }
    };
    exports2.YAMLError = YAMLError;
    exports2.YAMLParseError = YAMLParseError;
    exports2.YAMLWarning = YAMLWarning;
    exports2.prettifyError = prettifyError;
  }
});

// node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = __commonJS({
  "node_modules/yaml/dist/compose/resolve-props.js"(exports2) {
    "use strict";
    function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
      let spaceBefore = false;
      let atNewline = startOnNewline;
      let hasSpace = startOnNewline;
      let comment = "";
      let commentSep = "";
      let hasNewline = false;
      let reqSpace = false;
      let tab = null;
      let anchor = null;
      let tag = null;
      let newlineAfterProp = null;
      let comma = null;
      let found = null;
      let start = null;
      for (const token2 of tokens) {
        if (reqSpace) {
          if (token2.type !== "space" && token2.type !== "newline" && token2.type !== "comma")
            onError(token2.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
          reqSpace = false;
        }
        if (tab) {
          if (atNewline && token2.type !== "comment" && token2.type !== "newline") {
            onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
          }
          tab = null;
        }
        switch (token2.type) {
          case "space":
            if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token2.source.includes("	")) {
              tab = token2;
            }
            hasSpace = true;
            break;
          case "comment": {
            if (!hasSpace)
              onError(token2, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
            const cb = token2.source.substring(1) || " ";
            if (!comment)
              comment = cb;
            else
              comment += commentSep + cb;
            commentSep = "";
            atNewline = false;
            break;
          }
          case "newline":
            if (atNewline) {
              if (comment)
                comment += token2.source;
              else if (!found || indicator !== "seq-item-ind")
                spaceBefore = true;
            } else
              commentSep += token2.source;
            atNewline = true;
            hasNewline = true;
            if (anchor || tag)
              newlineAfterProp = token2;
            hasSpace = true;
            break;
          case "anchor":
            if (anchor)
              onError(token2, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
            if (token2.source.endsWith(":"))
              onError(token2.offset + token2.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
            anchor = token2;
            start ?? (start = token2.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          case "tag": {
            if (tag)
              onError(token2, "MULTIPLE_TAGS", "A node can have at most one tag");
            tag = token2;
            start ?? (start = token2.offset);
            atNewline = false;
            hasSpace = false;
            reqSpace = true;
            break;
          }
          case indicator:
            if (anchor || tag)
              onError(token2, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token2.source} indicator`);
            if (found)
              onError(token2, "UNEXPECTED_TOKEN", `Unexpected ${token2.source} in ${flow ?? "collection"}`);
            found = token2;
            atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
            hasSpace = false;
            break;
          case "comma":
            if (flow) {
              if (comma)
                onError(token2, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
              comma = token2;
              atNewline = false;
              hasSpace = false;
              break;
            }
          // else fallthrough
          default:
            onError(token2, "UNEXPECTED_TOKEN", `Unexpected ${token2.type} token`);
            atNewline = false;
            hasSpace = false;
        }
      }
      const last = tokens[tokens.length - 1];
      const end = last ? last.offset + last.source.length : offset;
      if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) {
        onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
      }
      if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq"))
        onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
      return {
        comma,
        found,
        spaceBefore,
        comment,
        hasNewline,
        anchor,
        tag,
        newlineAfterProp,
        end,
        start: start ?? end
      };
    }
    exports2.resolveProps = resolveProps;
  }
});

// node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = __commonJS({
  "node_modules/yaml/dist/compose/util-contains-newline.js"(exports2) {
    "use strict";
    function containsNewline(key) {
      if (!key)
        return null;
      switch (key.type) {
        case "alias":
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          if (key.source.includes("\n"))
            return true;
          if (key.end) {
            for (const st of key.end)
              if (st.type === "newline")
                return true;
          }
          return false;
        case "flow-collection":
          for (const it of key.items) {
            for (const st of it.start)
              if (st.type === "newline")
                return true;
            if (it.sep) {
              for (const st of it.sep)
                if (st.type === "newline")
                  return true;
            }
            if (containsNewline(it.key) || containsNewline(it.value))
              return true;
          }
          return false;
        default:
          return true;
      }
    }
    exports2.containsNewline = containsNewline;
  }
});

// node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = __commonJS({
  "node_modules/yaml/dist/compose/util-flow-indent-check.js"(exports2) {
    "use strict";
    var utilContainsNewline = require_util_contains_newline();
    function flowIndentCheck(indent, fc, onError) {
      if (fc?.type === "flow-collection") {
        const end = fc.end[0];
        if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) {
          const msg = "Flow end indicator should be more indented than parent";
          onError(end, "BAD_INDENT", msg, true);
        }
      }
    }
    exports2.flowIndentCheck = flowIndentCheck;
  }
});

// node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = __commonJS({
  "node_modules/yaml/dist/compose/util-map-includes.js"(exports2) {
    "use strict";
    var identity = require_identity();
    function mapIncludes(ctx, items, search) {
      const { uniqueKeys } = ctx.options;
      if (uniqueKeys === false)
        return false;
      const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
      return items.some((pair) => isEqual(pair.key, search));
    }
    exports2.mapIncludes = mapIncludes;
  }
});

// node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-map.js"(exports2) {
    "use strict";
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    var utilMapIncludes = require_util_map_includes();
    var startColMsg = "All mapping items must start at the same column";
    function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLMap.YAMLMap;
      const map = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      let offset = bm.offset;
      let commentEnd = null;
      for (const collItem of bm.items) {
        const { start, key, sep, value } = collItem;
        const keyProps = resolveProps.resolveProps(start, {
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: bm.indent,
          startOnNewline: true
        });
        const implicitKey = !keyProps.found;
        if (implicitKey) {
          if (key) {
            if (key.type === "block-seq")
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
            else if ("indent" in key && key.indent !== bm.indent)
              onError(offset, "BAD_INDENT", startColMsg);
          }
          if (!keyProps.anchor && !keyProps.tag && !sep) {
            commentEnd = keyProps.end;
            if (keyProps.comment) {
              if (map.comment)
                map.comment += "\n" + keyProps.comment;
              else
                map.comment = keyProps.comment;
            }
            continue;
          }
          if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) {
            onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
          }
        } else if (keyProps.found?.indent !== bm.indent) {
          onError(offset, "BAD_INDENT", startColMsg);
        }
        ctx.atKey = true;
        const keyStart = keyProps.end;
        const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
        ctx.atKey = false;
        if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
          onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
        const valueProps = resolveProps.resolveProps(sep ?? [], {
          indicator: "map-value-ind",
          next: value,
          offset: keyNode.range[2],
          onError,
          parentIndent: bm.indent,
          startOnNewline: !key || key.type === "block-scalar"
        });
        offset = valueProps.end;
        if (valueProps.found) {
          if (implicitKey) {
            if (value?.type === "block-map" && !valueProps.hasNewline)
              onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
            if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024)
              onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
          if (ctx.schema.compat)
            utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
          offset = valueNode.range[2];
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        } else {
          if (implicitKey)
            onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
          if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          map.items.push(pair);
        }
      }
      if (commentEnd && commentEnd < offset)
        onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
      map.range = [bm.offset, offset, commentEnd ?? offset];
      return map;
    }
    exports2.resolveBlockMap = resolveBlockMap;
  }
});

// node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-seq.js"(exports2) {
    "use strict";
    var YAMLSeq = require_YAMLSeq();
    var resolveProps = require_resolve_props();
    var utilFlowIndentCheck = require_util_flow_indent_check();
    function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
      const NodeClass = tag?.nodeClass ?? YAMLSeq.YAMLSeq;
      const seq = new NodeClass(ctx.schema);
      if (ctx.atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = bs.offset;
      let commentEnd = null;
      for (const { start, value } of bs.items) {
        const props = resolveProps.resolveProps(start, {
          indicator: "seq-item-ind",
          next: value,
          offset,
          onError,
          parentIndent: bs.indent,
          startOnNewline: true
        });
        if (!props.found) {
          if (props.anchor || props.tag || value) {
            if (value?.type === "block-seq")
              onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
            else
              onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
          } else {
            commentEnd = props.end;
            if (props.comment)
              seq.comment = props.comment;
            continue;
          }
        }
        const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
        if (ctx.schema.compat)
          utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
        offset = node.range[2];
        seq.items.push(node);
      }
      seq.range = [bs.offset, offset, commentEnd ?? offset];
      return seq;
    }
    exports2.resolveBlockSeq = resolveBlockSeq;
  }
});

// node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = __commonJS({
  "node_modules/yaml/dist/compose/resolve-end.js"(exports2) {
    "use strict";
    function resolveEnd(end, offset, reqSpace, onError) {
      let comment = "";
      if (end) {
        let hasSpace = false;
        let sep = "";
        for (const token2 of end) {
          const { source, type } = token2;
          switch (type) {
            case "space":
              hasSpace = true;
              break;
            case "comment": {
              if (reqSpace && !hasSpace)
                onError(token2, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
              const cb = source.substring(1) || " ";
              if (!comment)
                comment = cb;
              else
                comment += sep + cb;
              sep = "";
              break;
            }
            case "newline":
              if (comment)
                sep += source;
              hasSpace = true;
              break;
            default:
              onError(token2, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
          }
          offset += source.length;
        }
      }
      return { comment, offset };
    }
    exports2.resolveEnd = resolveEnd;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Pair = require_Pair();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    var utilContainsNewline = require_util_contains_newline();
    var utilMapIncludes = require_util_map_includes();
    var blockMsg = "Block collections are not allowed within flow collections";
    var isBlock = (token2) => token2 && (token2.type === "block-map" || token2.type === "block-seq");
    function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
      const isMap = fc.start.source === "{";
      const fcName = isMap ? "flow map" : "flow sequence";
      const NodeClass = tag?.nodeClass ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq);
      const coll = new NodeClass(ctx.schema);
      coll.flow = true;
      const atRoot = ctx.atRoot;
      if (atRoot)
        ctx.atRoot = false;
      if (ctx.atKey)
        ctx.atKey = false;
      let offset = fc.offset + fc.start.source.length;
      for (let i = 0; i < fc.items.length; ++i) {
        const collItem = fc.items[i];
        const { start, key, sep, value } = collItem;
        const props = resolveProps.resolveProps(start, {
          flow: fcName,
          indicator: "explicit-key-ind",
          next: key ?? sep?.[0],
          offset,
          onError,
          parentIndent: fc.indent,
          startOnNewline: false
        });
        if (!props.found) {
          if (!props.anchor && !props.tag && !sep && !value) {
            if (i === 0 && props.comma)
              onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
            else if (i < fc.items.length - 1)
              onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
            if (props.comment) {
              if (coll.comment)
                coll.comment += "\n" + props.comment;
              else
                coll.comment = props.comment;
            }
            offset = props.end;
            continue;
          }
          if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key))
            onError(
              key,
              // checked by containsNewline()
              "MULTILINE_IMPLICIT_KEY",
              "Implicit keys of flow sequence pairs need to be on a single line"
            );
        }
        if (i === 0) {
          if (props.comma)
            onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
        } else {
          if (!props.comma)
            onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
          if (props.comment) {
            let prevItemComment = "";
            loop: for (const st of start) {
              switch (st.type) {
                case "comma":
                case "space":
                  break;
                case "comment":
                  prevItemComment = st.source.substring(1);
                  break loop;
                default:
                  break loop;
              }
            }
            if (prevItemComment) {
              let prev = coll.items[coll.items.length - 1];
              if (identity.isPair(prev))
                prev = prev.value ?? prev.key;
              if (prev.comment)
                prev.comment += "\n" + prevItemComment;
              else
                prev.comment = prevItemComment;
              props.comment = props.comment.substring(prevItemComment.length + 1);
            }
          }
        }
        if (!isMap && !sep && !props.found) {
          const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
          coll.items.push(valueNode);
          offset = valueNode.range[2];
          if (isBlock(value))
            onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
        } else {
          ctx.atKey = true;
          const keyStart = props.end;
          const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
          if (isBlock(key))
            onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
          ctx.atKey = false;
          const valueProps = resolveProps.resolveProps(sep ?? [], {
            flow: fcName,
            indicator: "map-value-ind",
            next: value,
            offset: keyNode.range[2],
            onError,
            parentIndent: fc.indent,
            startOnNewline: false
          });
          if (valueProps.found) {
            if (!isMap && !props.found && ctx.options.strict) {
              if (sep)
                for (const st of sep) {
                  if (st === valueProps.found)
                    break;
                  if (st.type === "newline") {
                    onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
                    break;
                  }
                }
              if (props.start < valueProps.found.offset - 1024)
                onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
            }
          } else if (value) {
            if ("source" in value && value.source?.[0] === ":")
              onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
            else
              onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
          }
          const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
          if (valueNode) {
            if (isBlock(value))
              onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
          } else if (valueProps.comment) {
            if (keyNode.comment)
              keyNode.comment += "\n" + valueProps.comment;
            else
              keyNode.comment = valueProps.comment;
          }
          const pair = new Pair.Pair(keyNode, valueNode);
          if (ctx.options.keepSourceTokens)
            pair.srcToken = collItem;
          if (isMap) {
            const map = coll;
            if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode))
              onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
            map.items.push(pair);
          } else {
            const map = new YAMLMap.YAMLMap(ctx.schema);
            map.flow = true;
            map.items.push(pair);
            const endRange = (valueNode ?? keyNode).range;
            map.range = [keyNode.range[0], endRange[1], endRange[2]];
            coll.items.push(map);
          }
          offset = valueNode ? valueNode.range[2] : valueProps.end;
        }
      }
      const expectedEnd = isMap ? "}" : "]";
      const [ce, ...ee] = fc.end;
      let cePos = offset;
      if (ce?.source === expectedEnd)
        cePos = ce.offset + ce.source.length;
      else {
        const name = fcName[0].toUpperCase() + fcName.substring(1);
        const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
        onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
        if (ce && ce.source.length !== 1)
          ee.unshift(ce);
      }
      if (ee.length > 0) {
        const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
        if (end.comment) {
          if (coll.comment)
            coll.comment += "\n" + end.comment;
          else
            coll.comment = end.comment;
        }
        coll.range = [fc.offset, cePos, end.offset];
      } else {
        coll.range = [fc.offset, cePos, cePos];
      }
      return coll;
    }
    exports2.resolveFlowCollection = resolveFlowCollection;
  }
});

// node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = __commonJS({
  "node_modules/yaml/dist/compose/compose-collection.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var resolveBlockMap = require_resolve_block_map();
    var resolveBlockSeq = require_resolve_block_seq();
    var resolveFlowCollection = require_resolve_flow_collection();
    function resolveCollection(CN, ctx, token2, onError, tagName, tag) {
      const coll = token2.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token2, onError, tag) : token2.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token2, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token2, onError, tag);
      const Coll = coll.constructor;
      if (tagName === "!" || tagName === Coll.tagName) {
        coll.tag = Coll.tagName;
        return coll;
      }
      if (tagName)
        coll.tag = tagName;
      return coll;
    }
    function composeCollection(CN, ctx, token2, props, onError) {
      const tagToken = props.tag;
      const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
      if (token2.type === "block-seq") {
        const { anchor, newlineAfterProp: nl } = props;
        const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
        if (lastProp && (!nl || nl.offset < lastProp.offset)) {
          const message = "Missing newline after block sequence props";
          onError(lastProp, "MISSING_CHAR", message);
        }
      }
      const expType = token2.type === "block-map" ? "map" : token2.type === "block-seq" ? "seq" : token2.start.source === "{" ? "map" : "seq";
      if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") {
        return resolveCollection(CN, ctx, token2, onError, tagName);
      }
      let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
      if (!tag) {
        const kt = ctx.schema.knownTags[tagName];
        if (kt?.collection === expType) {
          ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
          tag = kt;
        } else {
          if (kt) {
            onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
          } else {
            onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
          }
          return resolveCollection(CN, ctx, token2, onError, tagName);
        }
      }
      const coll = resolveCollection(CN, ctx, token2, onError, tagName, tag);
      const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
      const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
      node.range = coll.range;
      node.tag = tagName;
      if (tag?.format)
        node.format = tag.format;
      return node;
    }
    exports2.composeCollection = composeCollection;
  }
});

// node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-block-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    function resolveBlockScalar(ctx, scalar, onError) {
      const start = scalar.offset;
      const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
      if (!header)
        return { value: "", type: null, comment: "", range: [start, start, start] };
      const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
      const lines = scalar.source ? splitLines(scalar.source) : [];
      let chompStart = lines.length;
      for (let i = lines.length - 1; i >= 0; --i) {
        const content = lines[i][1];
        if (content === "" || content === "\r")
          chompStart = i;
        else
          break;
      }
      if (chompStart === 0) {
        const value2 = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
        let end2 = start + header.length;
        if (scalar.source)
          end2 += scalar.source.length;
        return { value: value2, type, comment: header.comment, range: [start, end2, end2] };
      }
      let trimIndent = scalar.indent + header.indent;
      let offset = scalar.offset + header.length;
      let contentStart = 0;
      for (let i = 0; i < chompStart; ++i) {
        const [indent, content] = lines[i];
        if (content === "" || content === "\r") {
          if (header.indent === 0 && indent.length > trimIndent)
            trimIndent = indent.length;
        } else {
          if (indent.length < trimIndent) {
            const message = "Block scalars with more-indented leading empty lines must use an explicit indentation indicator";
            onError(offset + indent.length, "MISSING_CHAR", message);
          }
          if (header.indent === 0)
            trimIndent = indent.length;
          contentStart = i;
          if (trimIndent === 0 && !ctx.atRoot) {
            const message = "Block scalar values in collections must be indented";
            onError(offset, "BAD_INDENT", message);
          }
          break;
        }
        offset += indent.length + content.length + 1;
      }
      for (let i = lines.length - 1; i >= chompStart; --i) {
        if (lines[i][0].length > trimIndent)
          chompStart = i + 1;
      }
      let value = "";
      let sep = "";
      let prevMoreIndented = false;
      for (let i = 0; i < contentStart; ++i)
        value += lines[i][0].slice(trimIndent) + "\n";
      for (let i = contentStart; i < chompStart; ++i) {
        let [indent, content] = lines[i];
        offset += indent.length + content.length + 1;
        const crlf = content[content.length - 1] === "\r";
        if (crlf)
          content = content.slice(0, -1);
        if (content && indent.length < trimIndent) {
          const src = header.indent ? "explicit indentation indicator" : "first line";
          const message = `Block scalar lines must not be less indented than their ${src}`;
          onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
          indent = "";
        }
        if (type === Scalar.Scalar.BLOCK_LITERAL) {
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
        } else if (indent.length > trimIndent || content[0] === "	") {
          if (sep === " ")
            sep = "\n";
          else if (!prevMoreIndented && sep === "\n")
            sep = "\n\n";
          value += sep + indent.slice(trimIndent) + content;
          sep = "\n";
          prevMoreIndented = true;
        } else if (content === "") {
          if (sep === "\n")
            value += "\n";
          else
            sep = "\n";
        } else {
          value += sep + content;
          sep = " ";
          prevMoreIndented = false;
        }
      }
      switch (header.chomp) {
        case "-":
          break;
        case "+":
          for (let i = chompStart; i < lines.length; ++i)
            value += "\n" + lines[i][0].slice(trimIndent);
          if (value[value.length - 1] !== "\n")
            value += "\n";
          break;
        default:
          value += "\n";
      }
      const end = start + header.length + scalar.source.length;
      return { value, type, comment: header.comment, range: [start, end, end] };
    }
    function parseBlockScalarHeader({ offset, props }, strict, onError) {
      if (props[0].type !== "block-scalar-header") {
        onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
        return null;
      }
      const { source } = props[0];
      const mode = source[0];
      let indent = 0;
      let chomp = "";
      let error = -1;
      for (let i = 1; i < source.length; ++i) {
        const ch = source[i];
        if (!chomp && (ch === "-" || ch === "+"))
          chomp = ch;
        else {
          const n = Number(ch);
          if (!indent && n)
            indent = n;
          else if (error === -1)
            error = offset + i;
        }
      }
      if (error !== -1)
        onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
      let hasSpace = false;
      let comment = "";
      let length = source.length;
      for (let i = 1; i < props.length; ++i) {
        const token2 = props[i];
        switch (token2.type) {
          case "space":
            hasSpace = true;
          // fallthrough
          case "newline":
            length += token2.source.length;
            break;
          case "comment":
            if (strict && !hasSpace) {
              const message = "Comments must be separated from other tokens by white space characters";
              onError(token2, "MISSING_CHAR", message);
            }
            length += token2.source.length;
            comment = token2.source.substring(1);
            break;
          case "error":
            onError(token2, "UNEXPECTED_TOKEN", token2.message);
            length += token2.source.length;
            break;
          /* istanbul ignore next should not happen */
          default: {
            const message = `Unexpected token in block scalar header: ${token2.type}`;
            onError(token2, "UNEXPECTED_TOKEN", message);
            const ts = token2.source;
            if (ts && typeof ts === "string")
              length += ts.length;
          }
        }
      }
      return { mode, indent, chomp, comment, length };
    }
    function splitLines(source) {
      const split = source.split(/\n( *)/);
      const first = split[0];
      const m = first.match(/^( *)/);
      const line0 = m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first];
      const lines = [line0];
      for (let i = 1; i < split.length; i += 2)
        lines.push([split[i], split[i + 1]]);
      return lines;
    }
    exports2.resolveBlockScalar = resolveBlockScalar;
  }
});

// node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = __commonJS({
  "node_modules/yaml/dist/compose/resolve-flow-scalar.js"(exports2) {
    "use strict";
    var Scalar = require_Scalar();
    var resolveEnd = require_resolve_end();
    function resolveFlowScalar(scalar, strict, onError) {
      const { offset, type, source, end } = scalar;
      let _type;
      let value;
      const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
      switch (type) {
        case "scalar":
          _type = Scalar.Scalar.PLAIN;
          value = plainValue(source, _onError);
          break;
        case "single-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_SINGLE;
          value = singleQuotedValue(source, _onError);
          break;
        case "double-quoted-scalar":
          _type = Scalar.Scalar.QUOTE_DOUBLE;
          value = doubleQuotedValue(source, _onError);
          break;
        /* istanbul ignore next should not happen */
        default:
          onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
          return {
            value: "",
            type: null,
            comment: "",
            range: [offset, offset + source.length, offset + source.length]
          };
      }
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
      return {
        value,
        type: _type,
        comment: re.comment,
        range: [offset, valueEnd, re.offset]
      };
    }
    function plainValue(source, onError) {
      let badChar = "";
      switch (source[0]) {
        /* istanbul ignore next should not happen */
        case "	":
          badChar = "a tab character";
          break;
        case ",":
          badChar = "flow indicator character ,";
          break;
        case "%":
          badChar = "directive indicator character %";
          break;
        case "|":
        case ">": {
          badChar = `block scalar indicator ${source[0]}`;
          break;
        }
        case "@":
        case "`": {
          badChar = `reserved character ${source[0]}`;
          break;
        }
      }
      if (badChar)
        onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
      return unfoldLines(source);
    }
    function singleQuotedValue(source, onError) {
      if (source[source.length - 1] !== "'" || source.length === 1)
        onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
      return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
    }
    function unfoldLines(source) {
      const line = /(.*?)\r?\n/sy;
      let match = line.exec(source);
      if (!match)
        return source;
      let trimEnd, trimBoth;
      try {
        trimEnd = new RegExp("(?<![ 	])[ 	]+$");
        trimBoth = new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
      } catch {
        trimEnd = /[ \t]+$/;
        trimBoth = /^[ \t]+|[ \t]+$/g;
      }
      let res = match[1].replace(trimEnd, "");
      let sep = " ";
      let pos = line.lastIndex;
      while (match = line.exec(source)) {
        const lm = match[1].replace(trimBoth, "");
        if (lm === "") {
          if (sep === "\n")
            res += sep;
          else
            sep = "\n";
        } else {
          res += sep + lm;
          sep = " ";
        }
        pos = line.lastIndex;
      }
      const last = /[ \t]*(.*)/sy;
      last.lastIndex = pos;
      match = last.exec(source);
      return res + sep + (match?.[1] ?? "");
    }
    function doubleQuotedValue(source, onError) {
      let res = "";
      for (let i = 1; i < source.length - 1; ++i) {
        const ch = source[i];
        if (ch === "\r" && source[i + 1] === "\n")
          continue;
        if (ch === "\n") {
          const { fold, offset } = foldNewline(source, i);
          res += fold;
          i = offset;
        } else if (ch === "\\") {
          let next = source[++i];
          const cc = escapeCodes[next];
          if (cc)
            res += cc;
          else if (next === "\n") {
            next = source[i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "\r" && source[i + 1] === "\n") {
            next = source[++i + 1];
            while (next === " " || next === "	")
              next = source[++i + 1];
          } else if (next === "x" || next === "u" || next === "U") {
            const length = next === "x" ? 2 : next === "u" ? 4 : 8;
            res += parseCharCode(source, i + 1, length, onError);
            i += length;
          } else {
            const raw = source.substr(i - 1, 2);
            onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
            res += raw;
          }
        } else if (ch === " " || ch === "	") {
          const wsStart = i;
          let next = source[i + 1];
          while (next === " " || next === "	")
            next = source[++i + 1];
          if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n"))
            res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
        } else {
          res += ch;
        }
      }
      if (source[source.length - 1] !== '"' || source.length === 1)
        onError(source.length, "MISSING_CHAR", 'Missing closing "quote');
      return res;
    }
    function foldNewline(source, offset) {
      let fold = "";
      let ch = source[offset + 1];
      while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
        if (ch === "\r" && source[offset + 2] !== "\n")
          break;
        if (ch === "\n")
          fold += "\n";
        offset += 1;
        ch = source[offset + 1];
      }
      if (!fold)
        fold = " ";
      return { fold, offset };
    }
    var escapeCodes = {
      "0": "\0",
      // null character
      a: "\x07",
      // bell character
      b: "\b",
      // backspace
      e: "\x1B",
      // escape character
      f: "\f",
      // form feed
      n: "\n",
      // line feed
      r: "\r",
      // carriage return
      t: "	",
      // horizontal tab
      v: "\v",
      // vertical tab
      N: "\x85",
      // Unicode next line
      _: "\xA0",
      // Unicode non-breaking space
      L: "\u2028",
      // Unicode line separator
      P: "\u2029",
      // Unicode paragraph separator
      " ": " ",
      '"': '"',
      "/": "/",
      "\\": "\\",
      "	": "	"
    };
    function parseCharCode(source, offset, length, onError) {
      const cc = source.substr(offset, length);
      const ok = cc.length === length && /^[0-9a-fA-F]+$/.test(cc);
      const code = ok ? parseInt(cc, 16) : NaN;
      try {
        return String.fromCodePoint(code);
      } catch {
        const raw = source.substr(offset - 2, length + 2);
        onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
        return raw;
      }
    }
    exports2.resolveFlowScalar = resolveFlowScalar;
  }
});

// node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = __commonJS({
  "node_modules/yaml/dist/compose/compose-scalar.js"(exports2) {
    "use strict";
    var identity = require_identity();
    var Scalar = require_Scalar();
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    function composeScalar(ctx, token2, tagToken, onError) {
      const { value, type, comment, range } = token2.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token2, onError) : resolveFlowScalar.resolveFlowScalar(token2, ctx.options.strict, onError);
      const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
      let tag;
      if (ctx.options.stringKeys && ctx.atKey) {
        tag = ctx.schema[identity.SCALAR];
      } else if (tagName)
        tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
      else if (token2.type === "scalar")
        tag = findScalarTagByTest(ctx, value, token2, onError);
      else
        tag = ctx.schema[identity.SCALAR];
      let scalar;
      try {
        const res = tag.resolve(value, (msg) => onError(tagToken ?? token2, "TAG_RESOLVE_FAILED", msg), ctx.options);
        scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        onError(tagToken ?? token2, "TAG_RESOLVE_FAILED", msg);
        scalar = new Scalar.Scalar(value);
      }
      scalar.range = range;
      scalar.source = value;
      if (type)
        scalar.type = type;
      if (tagName)
        scalar.tag = tagName;
      if (tag.format)
        scalar.format = tag.format;
      if (comment)
        scalar.comment = comment;
      return scalar;
    }
    function findScalarTagByName(schema, value, tagName, tagToken, onError) {
      if (tagName === "!")
        return schema[identity.SCALAR];
      const matchWithTest = [];
      for (const tag of schema.tags) {
        if (!tag.collection && tag.tag === tagName) {
          if (tag.default && tag.test)
            matchWithTest.push(tag);
          else
            return tag;
        }
      }
      for (const tag of matchWithTest)
        if (tag.test?.test(value))
          return tag;
      const kt = schema.knownTags[tagName];
      if (kt && !kt.collection) {
        schema.tags.push(Object.assign({}, kt, { default: false, test: void 0 }));
        return kt;
      }
      onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
      return schema[identity.SCALAR];
    }
    function findScalarTagByTest({ atKey, directives, schema }, value, token2, onError) {
      const tag = schema.tags.find((tag2) => (tag2.default === true || atKey && tag2.default === "key") && tag2.test?.test(value)) || schema[identity.SCALAR];
      if (schema.compat) {
        const compat = schema.compat.find((tag2) => tag2.default && tag2.test?.test(value)) ?? schema[identity.SCALAR];
        if (tag.tag !== compat.tag) {
          const ts = directives.tagString(tag.tag);
          const cs = directives.tagString(compat.tag);
          const msg = `Value may be parsed as either ${ts} or ${cs}`;
          onError(token2, "TAG_RESOLVE_FAILED", msg, true);
        }
      }
      return tag;
    }
    exports2.composeScalar = composeScalar;
  }
});

// node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = __commonJS({
  "node_modules/yaml/dist/compose/util-empty-scalar-position.js"(exports2) {
    "use strict";
    function emptyScalarPosition(offset, before, pos) {
      if (before) {
        pos ?? (pos = before.length);
        for (let i = pos - 1; i >= 0; --i) {
          let st = before[i];
          switch (st.type) {
            case "space":
            case "comment":
            case "newline":
              offset -= st.source.length;
              continue;
          }
          st = before[++i];
          while (st?.type === "space") {
            offset += st.source.length;
            st = before[++i];
          }
          break;
        }
      }
      return offset;
    }
    exports2.emptyScalarPosition = emptyScalarPosition;
  }
});

// node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = __commonJS({
  "node_modules/yaml/dist/compose/compose-node.js"(exports2) {
    "use strict";
    var Alias = require_Alias();
    var identity = require_identity();
    var composeCollection = require_compose_collection();
    var composeScalar = require_compose_scalar();
    var resolveEnd = require_resolve_end();
    var utilEmptyScalarPosition = require_util_empty_scalar_position();
    var CN = { composeNode, composeEmptyNode };
    function composeNode(ctx, token2, props, onError) {
      const atKey = ctx.atKey;
      const { spaceBefore, comment, anchor, tag } = props;
      let node;
      let isSrcToken = true;
      switch (token2.type) {
        case "alias":
          node = composeAlias(ctx, token2, onError);
          if (anchor || tag)
            onError(token2, "ALIAS_PROPS", "An alias node must not specify any properties");
          break;
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "block-scalar":
          node = composeScalar.composeScalar(ctx, token2, tag, onError);
          if (anchor)
            node.anchor = anchor.source.substring(1);
          break;
        case "block-map":
        case "block-seq":
        case "flow-collection":
          try {
            node = composeCollection.composeCollection(CN, ctx, token2, props, onError);
            if (anchor)
              node.anchor = anchor.source.substring(1);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            onError(token2, "RESOURCE_EXHAUSTION", message);
          }
          break;
        default: {
          const message = token2.type === "error" ? token2.message : `Unsupported token (type: ${token2.type})`;
          onError(token2, "UNEXPECTED_TOKEN", message);
          isSrcToken = false;
        }
      }
      node ?? (node = composeEmptyNode(ctx, token2.offset, void 0, null, props, onError));
      if (anchor && node.anchor === "")
        onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) {
        const msg = "With stringKeys, all keys must be strings";
        onError(tag ?? token2, "NON_STRING_KEY", msg);
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        if (token2.type === "scalar" && token2.source === "")
          node.comment = comment;
        else
          node.commentBefore = comment;
      }
      if (ctx.options.keepSourceTokens && isSrcToken)
        node.srcToken = token2;
      return node;
    }
    function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
      const token2 = {
        type: "scalar",
        offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
        indent: -1,
        source: ""
      };
      const node = composeScalar.composeScalar(ctx, token2, tag, onError);
      if (anchor) {
        node.anchor = anchor.source.substring(1);
        if (node.anchor === "")
          onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
      }
      if (spaceBefore)
        node.spaceBefore = true;
      if (comment) {
        node.comment = comment;
        node.range[2] = end;
      }
      return node;
    }
    function composeAlias({ options }, { offset, source, end }, onError) {
      const alias = new Alias.Alias(source.substring(1));
      if (alias.source === "")
        onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
      if (alias.source.endsWith(":"))
        onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
      const valueEnd = offset + source.length;
      const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
      alias.range = [offset, valueEnd, re.offset];
      if (re.comment)
        alias.comment = re.comment;
      return alias;
    }
    exports2.composeEmptyNode = composeEmptyNode;
    exports2.composeNode = composeNode;
  }
});

// node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = __commonJS({
  "node_modules/yaml/dist/compose/compose-doc.js"(exports2) {
    "use strict";
    var Document = require_Document();
    var composeNode = require_compose_node();
    var resolveEnd = require_resolve_end();
    var resolveProps = require_resolve_props();
    function composeDoc(options, directives, { offset, start, value, end }, onError) {
      const opts = Object.assign({ _directives: directives }, options);
      const doc = new Document.Document(void 0, opts);
      const ctx = {
        atKey: false,
        atRoot: true,
        directives: doc.directives,
        options: doc.options,
        schema: doc.schema
      };
      const props = resolveProps.resolveProps(start, {
        indicator: "doc-start",
        next: value ?? end?.[0],
        offset,
        onError,
        parentIndent: 0,
        startOnNewline: true
      });
      if (props.found) {
        doc.directives.docStart = true;
        if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline)
          onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
      }
      doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
      const contentEnd = doc.contents.range[2];
      const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
      if (re.comment)
        doc.comment = re.comment;
      doc.range = [offset, contentEnd, re.offset];
      return doc;
    }
    exports2.composeDoc = composeDoc;
  }
});

// node_modules/yaml/dist/compose/composer.js
var require_composer = __commonJS({
  "node_modules/yaml/dist/compose/composer.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var directives = require_directives();
    var Document = require_Document();
    var errors = require_errors();
    var identity = require_identity();
    var composeDoc = require_compose_doc();
    var resolveEnd = require_resolve_end();
    function getErrorPos(src) {
      if (typeof src === "number")
        return [src, src + 1];
      if (Array.isArray(src))
        return src.length === 2 ? src : [src[0], src[1]];
      const { offset, source } = src;
      return [offset, offset + (typeof source === "string" ? source.length : 1)];
    }
    function parsePrelude(prelude) {
      let comment = "";
      let atComment = false;
      let afterEmptyLine = false;
      for (let i = 0; i < prelude.length; ++i) {
        const source = prelude[i];
        switch (source[0]) {
          case "#":
            comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
            atComment = true;
            afterEmptyLine = false;
            break;
          case "%":
            if (prelude[i + 1]?.[0] !== "#")
              i += 1;
            atComment = false;
            break;
          default:
            if (!atComment)
              afterEmptyLine = true;
            atComment = false;
        }
      }
      return { comment, afterEmptyLine };
    }
    var Composer = class {
      constructor(options = {}) {
        this.doc = null;
        this.atDirectives = false;
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
        this.onError = (source, code, message, warning) => {
          const pos = getErrorPos(source);
          if (warning)
            this.warnings.push(new errors.YAMLWarning(pos, code, message));
          else
            this.errors.push(new errors.YAMLParseError(pos, code, message));
        };
        this.directives = new directives.Directives({ version: options.version || "1.2" });
        this.options = options;
      }
      decorate(doc, afterDoc) {
        const { comment, afterEmptyLine } = parsePrelude(this.prelude);
        if (comment) {
          const dc = doc.contents;
          if (afterDoc) {
            doc.comment = doc.comment ? `${doc.comment}
${comment}` : comment;
          } else if (afterEmptyLine || doc.directives.docStart || !dc) {
            doc.commentBefore = comment;
          } else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
            let it = dc.items[0];
            if (identity.isPair(it))
              it = it.key;
            const cb = it.commentBefore;
            it.commentBefore = cb ? `${comment}
${cb}` : comment;
          } else {
            const cb = dc.commentBefore;
            dc.commentBefore = cb ? `${comment}
${cb}` : comment;
          }
        }
        if (afterDoc) {
          for (let i = 0; i < this.errors.length; ++i)
            doc.errors.push(this.errors[i]);
          for (let i = 0; i < this.warnings.length; ++i)
            doc.warnings.push(this.warnings[i]);
        } else {
          doc.errors = this.errors;
          doc.warnings = this.warnings;
        }
        this.prelude = [];
        this.errors = [];
        this.warnings = [];
      }
      /**
       * Current stream status information.
       *
       * Mostly useful at the end of input for an empty stream.
       */
      streamInfo() {
        return {
          comment: parsePrelude(this.prelude).comment,
          directives: this.directives,
          errors: this.errors,
          warnings: this.warnings
        };
      }
      /**
       * Compose tokens into documents.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *compose(tokens, forceDoc = false, endOffset = -1) {
        for (const token2 of tokens)
          yield* this.next(token2);
        yield* this.end(forceDoc, endOffset);
      }
      /** Advance the composer by one CST token. */
      *next(token2) {
        if (node_process.env.LOG_STREAM)
          console.dir(token2, { depth: null });
        switch (token2.type) {
          case "directive":
            this.directives.add(token2.source, (offset, message, warning) => {
              const pos = getErrorPos(token2);
              pos[0] += offset;
              this.onError(pos, "BAD_DIRECTIVE", message, warning);
            });
            this.prelude.push(token2.source);
            this.atDirectives = true;
            break;
          case "document": {
            const doc = composeDoc.composeDoc(this.options, this.directives, token2, this.onError);
            if (this.atDirectives && !doc.directives.docStart)
              this.onError(token2, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
            this.decorate(doc, false);
            if (this.doc)
              yield this.doc;
            this.doc = doc;
            this.atDirectives = false;
            break;
          }
          case "byte-order-mark":
          case "space":
            break;
          case "comment":
          case "newline":
            this.prelude.push(token2.source);
            break;
          case "error": {
            const msg = token2.source ? `${token2.message}: ${JSON.stringify(token2.source)}` : token2.message;
            const error = new errors.YAMLParseError(getErrorPos(token2), "UNEXPECTED_TOKEN", msg);
            if (this.atDirectives || !this.doc)
              this.errors.push(error);
            else
              this.doc.errors.push(error);
            break;
          }
          case "doc-end": {
            if (!this.doc) {
              const msg = "Unexpected doc-end without preceding document";
              this.errors.push(new errors.YAMLParseError(getErrorPos(token2), "UNEXPECTED_TOKEN", msg));
              break;
            }
            this.doc.directives.docEnd = true;
            const end = resolveEnd.resolveEnd(token2.end, token2.offset + token2.source.length, this.doc.options.strict, this.onError);
            this.decorate(this.doc, true);
            if (end.comment) {
              const dc = this.doc.comment;
              this.doc.comment = dc ? `${dc}
${end.comment}` : end.comment;
            }
            this.doc.range[2] = end.offset;
            break;
          }
          default:
            this.errors.push(new errors.YAMLParseError(getErrorPos(token2), "UNEXPECTED_TOKEN", `Unsupported token ${token2.type}`));
        }
      }
      /**
       * Call at end of input to yield any remaining document.
       *
       * @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
       * @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
       */
      *end(forceDoc = false, endOffset = -1) {
        if (this.doc) {
          this.decorate(this.doc, true);
          yield this.doc;
          this.doc = null;
        } else if (forceDoc) {
          const opts = Object.assign({ _directives: this.directives }, this.options);
          const doc = new Document.Document(void 0, opts);
          if (this.atDirectives)
            this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
          doc.range = [0, endOffset, endOffset];
          this.decorate(doc, false);
          yield doc;
        }
      }
    };
    exports2.Composer = Composer;
  }
});

// node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = __commonJS({
  "node_modules/yaml/dist/parse/cst-scalar.js"(exports2) {
    "use strict";
    var resolveBlockScalar = require_resolve_block_scalar();
    var resolveFlowScalar = require_resolve_flow_scalar();
    var errors = require_errors();
    var stringifyString = require_stringifyString();
    function resolveAsScalar(token2, strict = true, onError) {
      if (token2) {
        const _onError = (pos, code, message) => {
          const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
          if (onError)
            onError(offset, code, message);
          else
            throw new errors.YAMLParseError([offset, offset + 1], code, message);
        };
        switch (token2.type) {
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return resolveFlowScalar.resolveFlowScalar(token2, strict, _onError);
          case "block-scalar":
            return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token2, _onError);
        }
      }
      return null;
    }
    function createScalarToken(value, context) {
      const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey,
        indent: indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      const end = context.end ?? [
        { type: "newline", offset: -1, indent, source: "\n" }
      ];
      switch (source[0]) {
        case "|":
        case ">": {
          const he = source.indexOf("\n");
          const head = source.substring(0, he);
          const body = source.substring(he + 1) + "\n";
          const props = [
            { type: "block-scalar-header", offset, indent, source: head }
          ];
          if (!addEndtoBlockProps(props, end))
            props.push({ type: "newline", offset: -1, indent, source: "\n" });
          return { type: "block-scalar", offset, indent, props, source: body };
        }
        case '"':
          return { type: "double-quoted-scalar", offset, indent, source, end };
        case "'":
          return { type: "single-quoted-scalar", offset, indent, source, end };
        default:
          return { type: "scalar", offset, indent, source, end };
      }
    }
    function setScalarValue(token2, value, context = {}) {
      let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
      let indent = "indent" in token2 ? token2.indent : null;
      if (afterKey && typeof indent === "number")
        indent += 2;
      if (!type)
        switch (token2.type) {
          case "single-quoted-scalar":
            type = "QUOTE_SINGLE";
            break;
          case "double-quoted-scalar":
            type = "QUOTE_DOUBLE";
            break;
          case "block-scalar": {
            const header = token2.props[0];
            if (header.type !== "block-scalar-header")
              throw new Error("Invalid block scalar header");
            type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
            break;
          }
          default:
            type = "PLAIN";
        }
      const source = stringifyString.stringifyString({ type, value }, {
        implicitKey: implicitKey || indent === null,
        indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
        inFlow,
        options: { blockQuote: true, lineWidth: -1 }
      });
      switch (source[0]) {
        case "|":
        case ">":
          setBlockScalarValue(token2, source);
          break;
        case '"':
          setFlowScalarValue(token2, source, "double-quoted-scalar");
          break;
        case "'":
          setFlowScalarValue(token2, source, "single-quoted-scalar");
          break;
        default:
          setFlowScalarValue(token2, source, "scalar");
      }
    }
    function setBlockScalarValue(token2, source) {
      const he = source.indexOf("\n");
      const head = source.substring(0, he);
      const body = source.substring(he + 1) + "\n";
      if (token2.type === "block-scalar") {
        const header = token2.props[0];
        if (header.type !== "block-scalar-header")
          throw new Error("Invalid block scalar header");
        header.source = head;
        token2.source = body;
      } else {
        const { offset } = token2;
        const indent = "indent" in token2 ? token2.indent : -1;
        const props = [
          { type: "block-scalar-header", offset, indent, source: head }
        ];
        if (!addEndtoBlockProps(props, "end" in token2 ? token2.end : void 0))
          props.push({ type: "newline", offset: -1, indent, source: "\n" });
        for (const key of Object.keys(token2))
          if (key !== "type" && key !== "offset")
            delete token2[key];
        Object.assign(token2, { type: "block-scalar", indent, props, source: body });
      }
    }
    function addEndtoBlockProps(props, end) {
      if (end)
        for (const st of end)
          switch (st.type) {
            case "space":
            case "comment":
              props.push(st);
              break;
            case "newline":
              props.push(st);
              return true;
          }
      return false;
    }
    function setFlowScalarValue(token2, source, type) {
      switch (token2.type) {
        case "scalar":
        case "double-quoted-scalar":
        case "single-quoted-scalar":
          token2.type = type;
          token2.source = source;
          break;
        case "block-scalar": {
          const end = token2.props.slice(1);
          let oa = source.length;
          if (token2.props[0].type === "block-scalar-header")
            oa -= token2.props[0].source.length;
          for (const tok of end)
            tok.offset += oa;
          delete token2.props;
          Object.assign(token2, { type, source, end });
          break;
        }
        case "block-map":
        case "block-seq": {
          const offset = token2.offset + source.length;
          const nl = { type: "newline", offset, indent: token2.indent, source: "\n" };
          delete token2.items;
          Object.assign(token2, { type, source, end: [nl] });
          break;
        }
        default: {
          const indent = "indent" in token2 ? token2.indent : -1;
          const end = "end" in token2 && Array.isArray(token2.end) ? token2.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
          for (const key of Object.keys(token2))
            if (key !== "type" && key !== "offset")
              delete token2[key];
          Object.assign(token2, { type, indent, source, end });
        }
      }
    }
    exports2.createScalarToken = createScalarToken;
    exports2.resolveAsScalar = resolveAsScalar;
    exports2.setScalarValue = setScalarValue;
  }
});

// node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = __commonJS({
  "node_modules/yaml/dist/parse/cst-stringify.js"(exports2) {
    "use strict";
    var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
    function stringifyToken(token2) {
      switch (token2.type) {
        case "block-scalar": {
          let res = "";
          for (const tok of token2.props)
            res += stringifyToken(tok);
          return res + token2.source;
        }
        case "block-map":
        case "block-seq": {
          let res = "";
          for (const item of token2.items)
            res += stringifyItem(item);
          return res;
        }
        case "flow-collection": {
          let res = token2.start.source;
          for (const item of token2.items)
            res += stringifyItem(item);
          for (const st of token2.end)
            res += st.source;
          return res;
        }
        case "document": {
          let res = stringifyItem(token2);
          if (token2.end)
            for (const st of token2.end)
              res += st.source;
          return res;
        }
        default: {
          let res = token2.source;
          if ("end" in token2 && token2.end)
            for (const st of token2.end)
              res += st.source;
          return res;
        }
      }
    }
    function stringifyItem({ start, key, sep, value }) {
      let res = "";
      for (const st of start)
        res += st.source;
      if (key)
        res += stringifyToken(key);
      if (sep)
        for (const st of sep)
          res += st.source;
      if (value)
        res += stringifyToken(value);
      return res;
    }
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = __commonJS({
  "node_modules/yaml/dist/parse/cst-visit.js"(exports2) {
    "use strict";
    var BREAK = /* @__PURE__ */ Symbol("break visit");
    var SKIP = /* @__PURE__ */ Symbol("skip children");
    var REMOVE = /* @__PURE__ */ Symbol("remove item");
    function visit(cst, visitor) {
      if ("type" in cst && cst.type === "document")
        cst = { start: cst.start, value: cst.value };
      _visit(Object.freeze([]), cst, visitor);
    }
    visit.BREAK = BREAK;
    visit.SKIP = SKIP;
    visit.REMOVE = REMOVE;
    visit.itemAtPath = (cst, path) => {
      let item = cst;
      for (const [field, index] of path) {
        const tok = item?.[field];
        if (tok && "items" in tok) {
          item = tok.items[index];
        } else
          return void 0;
      }
      return item;
    };
    visit.parentCollection = (cst, path) => {
      const parent = visit.itemAtPath(cst, path.slice(0, -1));
      const field = path[path.length - 1][0];
      const coll = parent?.[field];
      if (coll && "items" in coll)
        return coll;
      throw new Error("Parent collection not found");
    };
    function _visit(path, item, visitor) {
      let ctrl = visitor(item, path);
      if (typeof ctrl === "symbol")
        return ctrl;
      for (const field of ["key", "value"]) {
        const token2 = item[field];
        if (token2 && "items" in token2) {
          for (let i = 0; i < token2.items.length; ++i) {
            const ci = _visit(Object.freeze(path.concat([[field, i]])), token2.items[i], visitor);
            if (typeof ci === "number")
              i = ci - 1;
            else if (ci === BREAK)
              return BREAK;
            else if (ci === REMOVE) {
              token2.items.splice(i, 1);
              i -= 1;
            }
          }
          if (typeof ctrl === "function" && field === "key")
            ctrl = ctrl(item, path);
        }
      }
      return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
    }
    exports2.visit = visit;
  }
});

// node_modules/yaml/dist/parse/cst.js
var require_cst = __commonJS({
  "node_modules/yaml/dist/parse/cst.js"(exports2) {
    "use strict";
    var cstScalar = require_cst_scalar();
    var cstStringify = require_cst_stringify();
    var cstVisit = require_cst_visit();
    var BOM = "\uFEFF";
    var DOCUMENT = "";
    var FLOW_END = "";
    var SCALAR = "";
    var isCollection = (token2) => !!token2 && "items" in token2;
    var isScalar = (token2) => !!token2 && (token2.type === "scalar" || token2.type === "single-quoted-scalar" || token2.type === "double-quoted-scalar" || token2.type === "block-scalar");
    function prettyToken(token2) {
      switch (token2) {
        case BOM:
          return "<BOM>";
        case DOCUMENT:
          return "<DOC>";
        case FLOW_END:
          return "<FLOW_END>";
        case SCALAR:
          return "<SCALAR>";
        default:
          return JSON.stringify(token2);
      }
    }
    function tokenType(source) {
      switch (source) {
        case BOM:
          return "byte-order-mark";
        case DOCUMENT:
          return "doc-mode";
        case FLOW_END:
          return "flow-error-end";
        case SCALAR:
          return "scalar";
        case "---":
          return "doc-start";
        case "...":
          return "doc-end";
        case "":
        case "\n":
        case "\r\n":
          return "newline";
        case "-":
          return "seq-item-ind";
        case "?":
          return "explicit-key-ind";
        case ":":
          return "map-value-ind";
        case "{":
          return "flow-map-start";
        case "}":
          return "flow-map-end";
        case "[":
          return "flow-seq-start";
        case "]":
          return "flow-seq-end";
        case ",":
          return "comma";
      }
      switch (source[0]) {
        case " ":
        case "	":
          return "space";
        case "#":
          return "comment";
        case "%":
          return "directive-line";
        case "*":
          return "alias";
        case "&":
          return "anchor";
        case "!":
          return "tag";
        case "'":
          return "single-quoted-scalar";
        case '"':
          return "double-quoted-scalar";
        case "|":
        case ">":
          return "block-scalar-header";
      }
      return null;
    }
    exports2.createScalarToken = cstScalar.createScalarToken;
    exports2.resolveAsScalar = cstScalar.resolveAsScalar;
    exports2.setScalarValue = cstScalar.setScalarValue;
    exports2.stringify = cstStringify.stringify;
    exports2.visit = cstVisit.visit;
    exports2.BOM = BOM;
    exports2.DOCUMENT = DOCUMENT;
    exports2.FLOW_END = FLOW_END;
    exports2.SCALAR = SCALAR;
    exports2.isCollection = isCollection;
    exports2.isScalar = isScalar;
    exports2.prettyToken = prettyToken;
    exports2.tokenType = tokenType;
  }
});

// node_modules/yaml/dist/parse/lexer.js
var require_lexer = __commonJS({
  "node_modules/yaml/dist/parse/lexer.js"(exports2) {
    "use strict";
    var cst = require_cst();
    function isEmpty(ch) {
      switch (ch) {
        case void 0:
        case " ":
        case "\n":
        case "\r":
        case "	":
          return true;
        default:
          return false;
      }
    }
    var hexDigits = new Set("0123456789ABCDEFabcdef");
    var tagChars = new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
    var flowIndicatorChars = new Set(",[]{}");
    var invalidAnchorChars = new Set(" ,[]{}\n\r	");
    var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
    var Lexer = class {
      constructor() {
        this.atEnd = false;
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        this.buffer = "";
        this.flowKey = false;
        this.flowLevel = 0;
        this.indentNext = 0;
        this.indentValue = 0;
        this.lineEndPos = null;
        this.next = null;
        this.pos = 0;
      }
      /**
       * Generate YAML tokens from the `source` string. If `incomplete`,
       * a part of the last line may be left as a buffer for the next call.
       *
       * @returns A generator of lexical tokens
       */
      *lex(source, incomplete = false) {
        if (source) {
          if (typeof source !== "string")
            throw TypeError("source is not a string");
          this.buffer = this.buffer ? this.buffer + source : source;
          this.lineEndPos = null;
        }
        this.atEnd = !incomplete;
        let next = this.next ?? "stream";
        while (next && (incomplete || this.hasChars(1)))
          next = yield* this.parseNext(next);
      }
      atLineEnd() {
        let i = this.pos;
        let ch = this.buffer[i];
        while (ch === " " || ch === "	")
          ch = this.buffer[++i];
        if (!ch || ch === "#" || ch === "\n")
          return true;
        if (ch === "\r")
          return this.buffer[i + 1] === "\n";
        return false;
      }
      charAt(n) {
        return this.buffer[this.pos + n];
      }
      continueScalar(offset) {
        let ch = this.buffer[offset];
        if (this.indentNext > 0) {
          let indent = 0;
          while (ch === " ")
            ch = this.buffer[++indent + offset];
          if (ch === "\r") {
            const next = this.buffer[indent + offset + 1];
            if (next === "\n" || !next && !this.atEnd)
              return offset + indent + 1;
          }
          return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
        }
        if (ch === "-" || ch === ".") {
          const dt = this.buffer.substr(offset, 3);
          if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3]))
            return -1;
        }
        return offset;
      }
      getLine() {
        let end = this.lineEndPos;
        if (typeof end !== "number" || end !== -1 && end < this.pos) {
          end = this.buffer.indexOf("\n", this.pos);
          this.lineEndPos = end;
        }
        if (end === -1)
          return this.atEnd ? this.buffer.substring(this.pos) : null;
        if (this.buffer[end - 1] === "\r")
          end -= 1;
        return this.buffer.substring(this.pos, end);
      }
      hasChars(n) {
        return this.pos + n <= this.buffer.length;
      }
      setNext(state) {
        this.buffer = this.buffer.substring(this.pos);
        this.pos = 0;
        this.lineEndPos = null;
        this.next = state;
        return null;
      }
      peek(n) {
        return this.buffer.substr(this.pos, n);
      }
      *parseNext(next) {
        switch (next) {
          case "stream":
            return yield* this.parseStream();
          case "line-start":
            return yield* this.parseLineStart();
          case "block-start":
            return yield* this.parseBlockStart();
          case "doc":
            return yield* this.parseDocument();
          case "flow":
            return yield* this.parseFlowCollection();
          case "quoted-scalar":
            return yield* this.parseQuotedScalar();
          case "block-scalar":
            return yield* this.parseBlockScalar();
          case "plain-scalar":
            return yield* this.parsePlainScalar();
        }
      }
      *parseStream() {
        let line = this.getLine();
        if (line === null)
          return this.setNext("stream");
        if (line[0] === cst.BOM) {
          yield* this.pushCount(1);
          line = line.substring(1);
        }
        if (line[0] === "%") {
          let dirEnd = line.length;
          let cs = line.indexOf("#");
          while (cs !== -1) {
            const ch = line[cs - 1];
            if (ch === " " || ch === "	") {
              dirEnd = cs - 1;
              break;
            } else {
              cs = line.indexOf("#", cs + 1);
            }
          }
          while (true) {
            const ch = line[dirEnd - 1];
            if (ch === " " || ch === "	")
              dirEnd -= 1;
            else
              break;
          }
          const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
          yield* this.pushCount(line.length - n);
          this.pushNewline();
          return "stream";
        }
        if (this.atLineEnd()) {
          const sp = yield* this.pushSpaces(true);
          yield* this.pushCount(line.length - sp);
          yield* this.pushNewline();
          return "stream";
        }
        yield cst.DOCUMENT;
        return yield* this.parseLineStart();
      }
      *parseLineStart() {
        const ch = this.charAt(0);
        if (!ch && !this.atEnd)
          return this.setNext("line-start");
        if (ch === "-" || ch === ".") {
          if (!this.atEnd && !this.hasChars(4))
            return this.setNext("line-start");
          const s = this.peek(3);
          if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
            yield* this.pushCount(3);
            this.indentValue = 0;
            this.indentNext = 0;
            return s === "---" ? "doc" : "stream";
          }
        }
        this.indentValue = yield* this.pushSpaces(false);
        if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1)))
          this.indentNext = this.indentValue;
        return yield* this.parseBlockStart();
      }
      *parseBlockStart() {
        const [ch0, ch1] = this.peek(2);
        if (!ch1 && !this.atEnd)
          return this.setNext("block-start");
        if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
          const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
          this.indentNext = this.indentValue + 1;
          this.indentValue += n;
          return "block-start";
        }
        return "doc";
      }
      *parseDocument() {
        yield* this.pushSpaces(true);
        const line = this.getLine();
        if (line === null)
          return this.setNext("doc");
        let n = yield* this.pushIndicators();
        switch (line[n]) {
          case "#":
            yield* this.pushCount(line.length - n);
          // fallthrough
          case void 0:
            yield* this.pushNewline();
            return yield* this.parseLineStart();
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel = 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            return "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "doc";
          case '"':
          case "'":
            return yield* this.parseQuotedScalar();
          case "|":
          case ">":
            n += yield* this.parseBlockScalarHeader();
            n += yield* this.pushSpaces(true);
            yield* this.pushCount(line.length - n);
            yield* this.pushNewline();
            return yield* this.parseBlockScalar();
          default:
            return yield* this.parsePlainScalar();
        }
      }
      *parseFlowCollection() {
        let nl, sp;
        let indent = -1;
        do {
          nl = yield* this.pushNewline();
          if (nl > 0) {
            sp = yield* this.pushSpaces(false);
            this.indentValue = indent = sp;
          } else {
            sp = 0;
          }
          sp += yield* this.pushSpaces(true);
        } while (nl + sp > 0);
        const line = this.getLine();
        if (line === null)
          return this.setNext("flow");
        if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
          const atFlowEndMarker = indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}");
          if (!atFlowEndMarker) {
            this.flowLevel = 0;
            yield cst.FLOW_END;
            return yield* this.parseLineStart();
          }
        }
        let n = 0;
        while (line[n] === ",") {
          n += yield* this.pushCount(1);
          n += yield* this.pushSpaces(true);
          this.flowKey = false;
        }
        n += yield* this.pushIndicators();
        switch (line[n]) {
          case void 0:
            return "flow";
          case "#":
            yield* this.pushCount(line.length - n);
            return "flow";
          case "{":
          case "[":
            yield* this.pushCount(1);
            this.flowKey = false;
            this.flowLevel += 1;
            return "flow";
          case "}":
          case "]":
            yield* this.pushCount(1);
            this.flowKey = true;
            this.flowLevel -= 1;
            return this.flowLevel ? "flow" : "doc";
          case "*":
            yield* this.pushUntil(isNotAnchorChar);
            return "flow";
          case '"':
          case "'":
            this.flowKey = true;
            return yield* this.parseQuotedScalar();
          case ":": {
            const next = this.charAt(1);
            if (this.flowKey || isEmpty(next) || next === ",") {
              this.flowKey = false;
              yield* this.pushCount(1);
              yield* this.pushSpaces(true);
              return "flow";
            }
          }
          // fallthrough
          default:
            this.flowKey = false;
            return yield* this.parsePlainScalar();
        }
      }
      *parseQuotedScalar() {
        const quote = this.charAt(0);
        let end = this.buffer.indexOf(quote, this.pos + 1);
        if (quote === "'") {
          while (end !== -1 && this.buffer[end + 1] === "'")
            end = this.buffer.indexOf("'", end + 2);
        } else {
          while (end !== -1) {
            let n = 0;
            while (this.buffer[end - 1 - n] === "\\")
              n += 1;
            if (n % 2 === 0)
              break;
            end = this.buffer.indexOf('"', end + 1);
          }
        }
        const qb = this.buffer.substring(0, end);
        let nl = qb.indexOf("\n", this.pos);
        if (nl !== -1) {
          while (nl !== -1) {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = qb.indexOf("\n", cs);
          }
          if (nl !== -1) {
            end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
          }
        }
        if (end === -1) {
          if (!this.atEnd)
            return this.setNext("quoted-scalar");
          end = this.buffer.length;
        }
        yield* this.pushToIndex(end + 1, false);
        return this.flowLevel ? "flow" : "doc";
      }
      *parseBlockScalarHeader() {
        this.blockScalarIndent = -1;
        this.blockScalarKeep = false;
        let i = this.pos;
        while (true) {
          const ch = this.buffer[++i];
          if (ch === "+")
            this.blockScalarKeep = true;
          else if (ch > "0" && ch <= "9")
            this.blockScalarIndent = Number(ch) - 1;
          else if (ch !== "-")
            break;
        }
        return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
      }
      *parseBlockScalar() {
        let nl = this.pos - 1;
        let indent = 0;
        let ch;
        loop: for (let i2 = this.pos; ch = this.buffer[i2]; ++i2) {
          switch (ch) {
            case " ":
              indent += 1;
              break;
            case "\n":
              nl = i2;
              indent = 0;
              break;
            case "\r": {
              const next = this.buffer[i2 + 1];
              if (!next && !this.atEnd)
                return this.setNext("block-scalar");
              if (next === "\n")
                break;
            }
            // fallthrough
            default:
              break loop;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("block-scalar");
        if (indent >= this.indentNext) {
          if (this.blockScalarIndent === -1)
            this.indentNext = indent;
          else {
            this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
          }
          do {
            const cs = this.continueScalar(nl + 1);
            if (cs === -1)
              break;
            nl = this.buffer.indexOf("\n", cs);
          } while (nl !== -1);
          if (nl === -1) {
            if (!this.atEnd)
              return this.setNext("block-scalar");
            nl = this.buffer.length;
          }
        }
        let i = nl + 1;
        ch = this.buffer[i];
        while (ch === " ")
          ch = this.buffer[++i];
        if (ch === "	") {
          while (ch === "	" || ch === " " || ch === "\r" || ch === "\n")
            ch = this.buffer[++i];
          nl = i - 1;
        } else if (!this.blockScalarKeep) {
          do {
            let i2 = nl - 1;
            let ch2 = this.buffer[i2];
            if (ch2 === "\r")
              ch2 = this.buffer[--i2];
            const lastChar = i2;
            while (ch2 === " ")
              ch2 = this.buffer[--i2];
            if (ch2 === "\n" && i2 >= this.pos && i2 + 1 + indent > lastChar)
              nl = i2;
            else
              break;
          } while (true);
        }
        yield cst.SCALAR;
        yield* this.pushToIndex(nl + 1, true);
        return yield* this.parseLineStart();
      }
      *parsePlainScalar() {
        const inFlow = this.flowLevel > 0;
        let end = this.pos - 1;
        let i = this.pos - 1;
        let ch;
        while (ch = this.buffer[++i]) {
          if (ch === ":") {
            const next = this.buffer[i + 1];
            if (isEmpty(next) || inFlow && flowIndicatorChars.has(next))
              break;
            end = i;
          } else if (isEmpty(ch)) {
            let next = this.buffer[i + 1];
            if (ch === "\r") {
              if (next === "\n") {
                i += 1;
                ch = "\n";
                next = this.buffer[i + 1];
              } else
                end = i;
            }
            if (next === "#" || inFlow && flowIndicatorChars.has(next))
              break;
            if (ch === "\n") {
              const cs = this.continueScalar(i + 1);
              if (cs === -1)
                break;
              i = Math.max(i, cs - 2);
            }
          } else {
            if (inFlow && flowIndicatorChars.has(ch))
              break;
            end = i;
          }
        }
        if (!ch && !this.atEnd)
          return this.setNext("plain-scalar");
        yield cst.SCALAR;
        yield* this.pushToIndex(end + 1, true);
        return inFlow ? "flow" : "doc";
      }
      *pushCount(n) {
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos += n;
          return n;
        }
        return 0;
      }
      *pushToIndex(i, allowEmpty) {
        const s = this.buffer.slice(this.pos, i);
        if (s) {
          yield s;
          this.pos += s.length;
          return s.length;
        } else if (allowEmpty)
          yield "";
        return 0;
      }
      *pushIndicators() {
        let n = 0;
        loop: while (true) {
          switch (this.charAt(0)) {
            case "!":
              n += yield* this.pushTag();
              n += yield* this.pushSpaces(true);
              continue loop;
            case "&":
              n += yield* this.pushUntil(isNotAnchorChar);
              n += yield* this.pushSpaces(true);
              continue loop;
            case "-":
            // this is an error
            case "?":
            // this is an error outside flow collections
            case ":": {
              const inFlow = this.flowLevel > 0;
              const ch1 = this.charAt(1);
              if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
                if (!inFlow)
                  this.indentNext = this.indentValue + 1;
                else if (this.flowKey)
                  this.flowKey = false;
                n += yield* this.pushCount(1);
                n += yield* this.pushSpaces(true);
                continue loop;
              }
            }
          }
          break loop;
        }
        return n;
      }
      *pushTag() {
        if (this.charAt(1) === "<") {
          let i = this.pos + 2;
          let ch = this.buffer[i];
          while (!isEmpty(ch) && ch !== ">")
            ch = this.buffer[++i];
          return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
        } else {
          let i = this.pos + 1;
          let ch = this.buffer[i];
          while (ch) {
            if (tagChars.has(ch))
              ch = this.buffer[++i];
            else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) {
              ch = this.buffer[i += 3];
            } else
              break;
          }
          return yield* this.pushToIndex(i, false);
        }
      }
      *pushNewline() {
        const ch = this.buffer[this.pos];
        if (ch === "\n")
          return yield* this.pushCount(1);
        else if (ch === "\r" && this.charAt(1) === "\n")
          return yield* this.pushCount(2);
        else
          return 0;
      }
      *pushSpaces(allowTabs) {
        let i = this.pos - 1;
        let ch;
        do {
          ch = this.buffer[++i];
        } while (ch === " " || allowTabs && ch === "	");
        const n = i - this.pos;
        if (n > 0) {
          yield this.buffer.substr(this.pos, n);
          this.pos = i;
        }
        return n;
      }
      *pushUntil(test) {
        let i = this.pos;
        let ch = this.buffer[i];
        while (!test(ch))
          ch = this.buffer[++i];
        return yield* this.pushToIndex(i, false);
      }
    };
    exports2.Lexer = Lexer;
  }
});

// node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = __commonJS({
  "node_modules/yaml/dist/parse/line-counter.js"(exports2) {
    "use strict";
    var LineCounter = class {
      constructor() {
        this.lineStarts = [];
        this.addNewLine = (offset) => this.lineStarts.push(offset);
        this.linePos = (offset) => {
          let low = 0;
          let high = this.lineStarts.length;
          while (low < high) {
            const mid = low + high >> 1;
            if (this.lineStarts[mid] < offset)
              low = mid + 1;
            else
              high = mid;
          }
          if (this.lineStarts[low] === offset)
            return { line: low + 1, col: 1 };
          if (low === 0)
            return { line: 0, col: offset };
          const start = this.lineStarts[low - 1];
          return { line: low, col: offset - start + 1 };
        };
      }
    };
    exports2.LineCounter = LineCounter;
  }
});

// node_modules/yaml/dist/parse/parser.js
var require_parser = __commonJS({
  "node_modules/yaml/dist/parse/parser.js"(exports2) {
    "use strict";
    var node_process = require("process");
    var cst = require_cst();
    var lexer = require_lexer();
    function includesToken(list, type) {
      for (let i = 0; i < list.length; ++i)
        if (list[i].type === type)
          return true;
      return false;
    }
    function findNonEmptyIndex(list) {
      for (let i = 0; i < list.length; ++i) {
        switch (list[i].type) {
          case "space":
          case "comment":
          case "newline":
            break;
          default:
            return i;
        }
      }
      return -1;
    }
    function isFlowToken(token2) {
      switch (token2?.type) {
        case "alias":
        case "scalar":
        case "single-quoted-scalar":
        case "double-quoted-scalar":
        case "flow-collection":
          return true;
        default:
          return false;
      }
    }
    function getPrevProps(parent) {
      switch (parent.type) {
        case "document":
          return parent.start;
        case "block-map": {
          const it = parent.items[parent.items.length - 1];
          return it.sep ?? it.start;
        }
        case "block-seq":
          return parent.items[parent.items.length - 1].start;
        /* istanbul ignore next should not happen */
        default:
          return [];
      }
    }
    function getFirstKeyStartProps(prev) {
      if (prev.length === 0)
        return [];
      let i = prev.length;
      loop: while (--i >= 0) {
        switch (prev[i].type) {
          case "doc-start":
          case "explicit-key-ind":
          case "map-value-ind":
          case "seq-item-ind":
          case "newline":
            break loop;
        }
      }
      while (prev[++i]?.type === "space") {
      }
      return prev.splice(i, prev.length);
    }
    function arrayPushArray(target, source) {
      if (source.length < 1e5)
        Array.prototype.push.apply(target, source);
      else
        for (let i = 0; i < source.length; ++i)
          target.push(source[i]);
    }
    function fixFlowSeqItems(fc) {
      if (fc.start.type === "flow-seq-start") {
        for (const it of fc.items) {
          if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
            if (it.key)
              it.value = it.key;
            delete it.key;
            if (isFlowToken(it.value)) {
              if (it.value.end)
                arrayPushArray(it.value.end, it.sep);
              else
                it.value.end = it.sep;
            } else
              arrayPushArray(it.start, it.sep);
            delete it.sep;
          }
        }
      }
    }
    var Parser = class {
      /**
       * @param onNewLine - If defined, called separately with the start position of
       *   each new line (in `parse()`, including the start of input).
       */
      constructor(onNewLine) {
        this.atNewLine = true;
        this.atScalar = false;
        this.indent = 0;
        this.offset = 0;
        this.onKeyLine = false;
        this.stack = [];
        this.source = "";
        this.type = "";
        this.lexer = new lexer.Lexer();
        this.onNewLine = onNewLine;
      }
      /**
       * Parse `source` as a YAML stream.
       * If `incomplete`, a part of the last line may be left as a buffer for the next call.
       *
       * Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
       *
       * @returns A generator of tokens representing each directive, document, and other structure.
       */
      *parse(source, incomplete = false) {
        if (this.onNewLine && this.offset === 0)
          this.onNewLine(0);
        for (const lexeme of this.lexer.lex(source, incomplete))
          yield* this.next(lexeme);
        if (!incomplete)
          yield* this.end();
      }
      /**
       * Advance the parser by the `source` of one lexical token.
       */
      *next(source) {
        this.source = source;
        if (node_process.env.LOG_TOKENS)
          console.log("|", cst.prettyToken(source));
        if (this.atScalar) {
          this.atScalar = false;
          yield* this.step();
          this.offset += source.length;
          return;
        }
        const type = cst.tokenType(source);
        if (!type) {
          const message = `Not a YAML token: ${source}`;
          yield* this.pop({ type: "error", offset: this.offset, message, source });
          this.offset += source.length;
        } else if (type === "scalar") {
          this.atNewLine = false;
          this.atScalar = true;
          this.type = "scalar";
        } else {
          this.type = type;
          yield* this.step();
          switch (type) {
            case "newline":
              this.atNewLine = true;
              this.indent = 0;
              if (this.onNewLine)
                this.onNewLine(this.offset + source.length);
              break;
            case "space":
              if (this.atNewLine && source[0] === " ")
                this.indent += source.length;
              break;
            case "explicit-key-ind":
            case "map-value-ind":
            case "seq-item-ind":
              if (this.atNewLine)
                this.indent += source.length;
              break;
            case "doc-mode":
            case "flow-error-end":
              return;
            default:
              this.atNewLine = false;
          }
          this.offset += source.length;
        }
      }
      /** Call at end of input to push out any remaining constructions */
      *end() {
        while (this.stack.length > 0)
          yield* this.pop();
      }
      get sourceToken() {
        const st = {
          type: this.type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
        return st;
      }
      *step() {
        const top = this.peek(1);
        if (this.type === "doc-end" && top?.type !== "doc-end") {
          while (this.stack.length > 0)
            yield* this.pop();
          this.stack.push({
            type: "doc-end",
            offset: this.offset,
            source: this.source
          });
          return;
        }
        if (!top)
          return yield* this.stream();
        switch (top.type) {
          case "document":
            return yield* this.document(top);
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return yield* this.scalar(top);
          case "block-scalar":
            return yield* this.blockScalar(top);
          case "block-map":
            return yield* this.blockMap(top);
          case "block-seq":
            return yield* this.blockSequence(top);
          case "flow-collection":
            return yield* this.flowCollection(top);
          case "doc-end":
            return yield* this.documentEnd(top);
        }
        yield* this.pop();
      }
      peek(n) {
        return this.stack[this.stack.length - n];
      }
      *pop(error) {
        const token2 = error ?? this.stack.pop();
        if (!token2) {
          const message = "Tried to pop an empty stack";
          yield { type: "error", offset: this.offset, source: "", message };
        } else if (this.stack.length === 0) {
          yield token2;
        } else {
          const top = this.peek(1);
          if (token2.type === "block-scalar") {
            token2.indent = "indent" in top ? top.indent : 0;
          } else if (token2.type === "flow-collection" && top.type === "document") {
            token2.indent = 0;
          }
          if (token2.type === "flow-collection")
            fixFlowSeqItems(token2);
          switch (top.type) {
            case "document":
              top.value = token2;
              break;
            case "block-scalar":
              top.props.push(token2);
              break;
            case "block-map": {
              const it = top.items[top.items.length - 1];
              if (it.value) {
                top.items.push({ start: [], key: token2, sep: [] });
                this.onKeyLine = true;
                return;
              } else if (it.sep) {
                it.value = token2;
              } else {
                Object.assign(it, { key: token2, sep: [] });
                this.onKeyLine = !it.explicitKey;
                return;
              }
              break;
            }
            case "block-seq": {
              const it = top.items[top.items.length - 1];
              if (it.value)
                top.items.push({ start: [], value: token2 });
              else
                it.value = token2;
              break;
            }
            case "flow-collection": {
              const it = top.items[top.items.length - 1];
              if (!it || it.value)
                top.items.push({ start: [], key: token2, sep: [] });
              else if (it.sep)
                it.value = token2;
              else
                Object.assign(it, { key: token2, sep: [] });
              return;
            }
            /* istanbul ignore next should not happen */
            default:
              yield* this.pop();
              yield* this.pop(token2);
          }
          if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token2.type === "block-map" || token2.type === "block-seq")) {
            const last = token2.items[token2.items.length - 1];
            if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token2.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token2.indent))) {
              if (top.type === "document")
                top.end = last.start;
              else
                top.items.push({ start: last.start });
              token2.items.splice(-1, 1);
            }
          }
        }
      }
      *stream() {
        switch (this.type) {
          case "directive-line":
            yield { type: "directive", offset: this.offset, source: this.source };
            return;
          case "byte-order-mark":
          case "space":
          case "comment":
          case "newline":
            yield this.sourceToken;
            return;
          case "doc-mode":
          case "doc-start": {
            const doc = {
              type: "document",
              offset: this.offset,
              start: []
            };
            if (this.type === "doc-start")
              doc.start.push(this.sourceToken);
            this.stack.push(doc);
            return;
          }
        }
        yield {
          type: "error",
          offset: this.offset,
          message: `Unexpected ${this.type} token in YAML stream`,
          source: this.source
        };
      }
      *document(doc) {
        if (doc.value)
          return yield* this.lineEnd(doc);
        switch (this.type) {
          case "doc-start": {
            if (findNonEmptyIndex(doc.start) !== -1) {
              yield* this.pop();
              yield* this.step();
            } else
              doc.start.push(this.sourceToken);
            return;
          }
          case "anchor":
          case "tag":
          case "space":
          case "comment":
          case "newline":
            doc.start.push(this.sourceToken);
            return;
        }
        const bv = this.startBlockValue(doc);
        if (bv)
          this.stack.push(bv);
        else {
          yield {
            type: "error",
            offset: this.offset,
            message: `Unexpected ${this.type} token in YAML document`,
            source: this.source
          };
        }
      }
      *scalar(scalar) {
        if (this.type === "map-value-ind") {
          const prev = getPrevProps(this.peek(2));
          const start = getFirstKeyStartProps(prev);
          let sep;
          if (scalar.end) {
            sep = scalar.end;
            sep.push(this.sourceToken);
            delete scalar.end;
          } else
            sep = [this.sourceToken];
          const map = {
            type: "block-map",
            offset: scalar.offset,
            indent: scalar.indent,
            items: [{ start, key: scalar, sep }]
          };
          this.onKeyLine = true;
          this.stack[this.stack.length - 1] = map;
        } else
          yield* this.lineEnd(scalar);
      }
      *blockScalar(scalar) {
        switch (this.type) {
          case "space":
          case "comment":
          case "newline":
            scalar.props.push(this.sourceToken);
            return;
          case "scalar":
            scalar.source = this.source;
            this.atNewLine = true;
            this.indent = 0;
            if (this.onNewLine) {
              let nl = this.source.indexOf("\n") + 1;
              while (nl !== 0) {
                this.onNewLine(this.offset + nl);
                nl = this.source.indexOf("\n", nl) + 1;
              }
            }
            yield* this.pop();
            break;
          /* istanbul ignore next should not happen */
          default:
            yield* this.pop();
            yield* this.step();
        }
      }
      *blockMap(map) {
        const it = map.items[map.items.length - 1];
        switch (this.type) {
          case "newline":
            this.onKeyLine = false;
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              it.start.push(this.sourceToken);
            }
            return;
          case "space":
          case "comment":
            if (it.value) {
              map.items.push({ start: [this.sourceToken] });
            } else if (it.sep) {
              it.sep.push(this.sourceToken);
            } else {
              if (this.atIndentedComment(it.start, map.indent)) {
                const prev = map.items[map.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  map.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
        }
        if (this.indent >= map.indent) {
          const atMapIndent = !this.onKeyLine && this.indent === map.indent;
          const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
          let start = [];
          if (atNextItem && it.sep && !it.value) {
            const nl = [];
            for (let i = 0; i < it.sep.length; ++i) {
              const st = it.sep[i];
              switch (st.type) {
                case "newline":
                  nl.push(i);
                  break;
                case "space":
                  break;
                case "comment":
                  if (st.indent > map.indent)
                    nl.length = 0;
                  break;
                default:
                  nl.length = 0;
              }
            }
            if (nl.length >= 2)
              start = it.sep.splice(nl[1]);
          }
          switch (this.type) {
            case "anchor":
            case "tag":
              if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start });
                this.onKeyLine = true;
              } else if (it.sep) {
                it.sep.push(this.sourceToken);
              } else {
                it.start.push(this.sourceToken);
              }
              return;
            case "explicit-key-ind":
              if (!it.sep && !it.explicitKey) {
                it.start.push(this.sourceToken);
                it.explicitKey = true;
              } else if (atNextItem || it.value) {
                start.push(this.sourceToken);
                map.items.push({ start, explicitKey: true });
              } else {
                this.stack.push({
                  type: "block-map",
                  offset: this.offset,
                  indent: this.indent,
                  items: [{ start: [this.sourceToken], explicitKey: true }]
                });
              }
              this.onKeyLine = true;
              return;
            case "map-value-ind":
              if (it.explicitKey) {
                if (!it.sep) {
                  if (includesToken(it.start, "newline")) {
                    Object.assign(it, { key: null, sep: [this.sourceToken] });
                  } else {
                    const start2 = getFirstKeyStartProps(it.start);
                    this.stack.push({
                      type: "block-map",
                      offset: this.offset,
                      indent: this.indent,
                      items: [{ start: start2, key: null, sep: [this.sourceToken] }]
                    });
                  }
                } else if (it.value) {
                  map.items.push({ start: [], key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start, key: null, sep: [this.sourceToken] }]
                  });
                } else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
                  const start2 = getFirstKeyStartProps(it.start);
                  const key = it.key;
                  const sep = it.sep;
                  sep.push(this.sourceToken);
                  delete it.key;
                  delete it.sep;
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: start2, key, sep }]
                  });
                } else if (start.length > 0) {
                  it.sep = it.sep.concat(start, this.sourceToken);
                } else {
                  it.sep.push(this.sourceToken);
                }
              } else {
                if (!it.sep) {
                  Object.assign(it, { key: null, sep: [this.sourceToken] });
                } else if (it.value || atNextItem) {
                  map.items.push({ start, key: null, sep: [this.sourceToken] });
                } else if (includesToken(it.sep, "map-value-ind")) {
                  this.stack.push({
                    type: "block-map",
                    offset: this.offset,
                    indent: this.indent,
                    items: [{ start: [], key: null, sep: [this.sourceToken] }]
                  });
                } else {
                  it.sep.push(this.sourceToken);
                }
              }
              this.onKeyLine = true;
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (atNextItem || it.value) {
                map.items.push({ start, key: fs, sep: [] });
                this.onKeyLine = true;
              } else if (it.sep) {
                this.stack.push(fs);
              } else {
                Object.assign(it, { key: fs, sep: [] });
                this.onKeyLine = true;
              }
              return;
            }
            default: {
              const bv = this.startBlockValue(map);
              if (bv) {
                if (bv.type === "block-seq") {
                  if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
                    yield* this.pop({
                      type: "error",
                      offset: this.offset,
                      message: "Unexpected block-seq-ind on same line with key",
                      source: this.source
                    });
                    return;
                  }
                } else if (atMapIndent) {
                  map.items.push({ start });
                }
                this.stack.push(bv);
                return;
              }
            }
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *blockSequence(seq) {
        const it = seq.items[seq.items.length - 1];
        switch (this.type) {
          case "newline":
            if (it.value) {
              const end = "end" in it.value ? it.value.end : void 0;
              const last = Array.isArray(end) ? end[end.length - 1] : void 0;
              if (last?.type === "comment")
                end?.push(this.sourceToken);
              else
                seq.items.push({ start: [this.sourceToken] });
            } else
              it.start.push(this.sourceToken);
            return;
          case "space":
          case "comment":
            if (it.value)
              seq.items.push({ start: [this.sourceToken] });
            else {
              if (this.atIndentedComment(it.start, seq.indent)) {
                const prev = seq.items[seq.items.length - 2];
                const end = prev?.value?.end;
                if (Array.isArray(end)) {
                  arrayPushArray(end, it.start);
                  end.push(this.sourceToken);
                  seq.items.pop();
                  return;
                }
              }
              it.start.push(this.sourceToken);
            }
            return;
          case "anchor":
          case "tag":
            if (it.value || this.indent <= seq.indent)
              break;
            it.start.push(this.sourceToken);
            return;
          case "seq-item-ind":
            if (this.indent !== seq.indent)
              break;
            if (it.value || includesToken(it.start, "seq-item-ind"))
              seq.items.push({ start: [this.sourceToken] });
            else
              it.start.push(this.sourceToken);
            return;
        }
        if (this.indent > seq.indent) {
          const bv = this.startBlockValue(seq);
          if (bv) {
            this.stack.push(bv);
            return;
          }
        }
        yield* this.pop();
        yield* this.step();
      }
      *flowCollection(fc) {
        const it = fc.items[fc.items.length - 1];
        if (this.type === "flow-error-end") {
          let top;
          do {
            yield* this.pop();
            top = this.peek(1);
          } while (top?.type === "flow-collection");
        } else if (fc.end.length === 0) {
          switch (this.type) {
            case "comma":
            case "explicit-key-ind":
              if (!it || it.sep)
                fc.items.push({ start: [this.sourceToken] });
              else
                it.start.push(this.sourceToken);
              return;
            case "map-value-ind":
              if (!it || it.value)
                fc.items.push({ start: [], key: null, sep: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                Object.assign(it, { key: null, sep: [this.sourceToken] });
              return;
            case "space":
            case "comment":
            case "newline":
            case "anchor":
            case "tag":
              if (!it || it.value)
                fc.items.push({ start: [this.sourceToken] });
              else if (it.sep)
                it.sep.push(this.sourceToken);
              else
                it.start.push(this.sourceToken);
              return;
            case "alias":
            case "scalar":
            case "single-quoted-scalar":
            case "double-quoted-scalar": {
              const fs = this.flowScalar(this.type);
              if (!it || it.value)
                fc.items.push({ start: [], key: fs, sep: [] });
              else if (it.sep)
                this.stack.push(fs);
              else
                Object.assign(it, { key: fs, sep: [] });
              return;
            }
            case "flow-map-end":
            case "flow-seq-end":
              fc.end.push(this.sourceToken);
              return;
          }
          const bv = this.startBlockValue(fc);
          if (bv)
            this.stack.push(bv);
          else {
            yield* this.pop();
            yield* this.step();
          }
        } else {
          const parent = this.peek(2);
          if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
            yield* this.pop();
            yield* this.step();
          } else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            fixFlowSeqItems(fc);
            const sep = fc.end.splice(1, fc.end.length);
            sep.push(this.sourceToken);
            const map = {
              type: "block-map",
              offset: fc.offset,
              indent: fc.indent,
              items: [{ start, key: fc, sep }]
            };
            this.onKeyLine = true;
            this.stack[this.stack.length - 1] = map;
          } else {
            yield* this.lineEnd(fc);
          }
        }
      }
      flowScalar(type) {
        if (this.onNewLine) {
          let nl = this.source.indexOf("\n") + 1;
          while (nl !== 0) {
            this.onNewLine(this.offset + nl);
            nl = this.source.indexOf("\n", nl) + 1;
          }
        }
        return {
          type,
          offset: this.offset,
          indent: this.indent,
          source: this.source
        };
      }
      startBlockValue(parent) {
        switch (this.type) {
          case "alias":
          case "scalar":
          case "single-quoted-scalar":
          case "double-quoted-scalar":
            return this.flowScalar(this.type);
          case "block-scalar-header":
            return {
              type: "block-scalar",
              offset: this.offset,
              indent: this.indent,
              props: [this.sourceToken],
              source: ""
            };
          case "flow-map-start":
          case "flow-seq-start":
            return {
              type: "flow-collection",
              offset: this.offset,
              indent: this.indent,
              start: this.sourceToken,
              items: [],
              end: []
            };
          case "seq-item-ind":
            return {
              type: "block-seq",
              offset: this.offset,
              indent: this.indent,
              items: [{ start: [this.sourceToken] }]
            };
          case "explicit-key-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            start.push(this.sourceToken);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, explicitKey: true }]
            };
          }
          case "map-value-ind": {
            this.onKeyLine = true;
            const prev = getPrevProps(parent);
            const start = getFirstKeyStartProps(prev);
            return {
              type: "block-map",
              offset: this.offset,
              indent: this.indent,
              items: [{ start, key: null, sep: [this.sourceToken] }]
            };
          }
        }
        return null;
      }
      atIndentedComment(start, indent) {
        if (this.type !== "comment")
          return false;
        if (this.indent <= indent)
          return false;
        return start.every((st) => st.type === "newline" || st.type === "space");
      }
      *documentEnd(docEnd) {
        if (this.type !== "doc-mode") {
          if (docEnd.end)
            docEnd.end.push(this.sourceToken);
          else
            docEnd.end = [this.sourceToken];
          if (this.type === "newline")
            yield* this.pop();
        }
      }
      *lineEnd(token2) {
        switch (this.type) {
          case "comma":
          case "doc-start":
          case "doc-end":
          case "flow-seq-end":
          case "flow-map-end":
          case "map-value-ind":
            yield* this.pop();
            yield* this.step();
            break;
          case "newline":
            this.onKeyLine = false;
          // fallthrough
          case "space":
          case "comment":
          default:
            if (token2.end)
              token2.end.push(this.sourceToken);
            else
              token2.end = [this.sourceToken];
            if (this.type === "newline")
              yield* this.pop();
        }
      }
    };
    exports2.Parser = Parser;
  }
});

// node_modules/yaml/dist/public-api.js
var require_public_api = __commonJS({
  "node_modules/yaml/dist/public-api.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var errors = require_errors();
    var log = require_log();
    var identity = require_identity();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    function parseOptions(options) {
      const prettyErrors = options.prettyErrors !== false;
      const lineCounter$1 = options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null;
      return { lineCounter: lineCounter$1, prettyErrors };
    }
    function parseAllDocuments(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      const docs = Array.from(composer$1.compose(parser$1.parse(source)));
      if (prettyErrors && lineCounter2)
        for (const doc of docs) {
          doc.errors.forEach(errors.prettifyError(source, lineCounter2));
          doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
        }
      if (docs.length > 0)
        return docs;
      return Object.assign([], { empty: true }, composer$1.streamInfo());
    }
    function parseDocument(source, options = {}) {
      const { lineCounter: lineCounter2, prettyErrors } = parseOptions(options);
      const parser$1 = new parser.Parser(lineCounter2?.addNewLine);
      const composer$1 = new composer.Composer(options);
      let doc = null;
      for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) {
        if (!doc)
          doc = _doc;
        else if (doc.options.logLevel !== "silent") {
          doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
          break;
        }
      }
      if (prettyErrors && lineCounter2) {
        doc.errors.forEach(errors.prettifyError(source, lineCounter2));
        doc.warnings.forEach(errors.prettifyError(source, lineCounter2));
      }
      return doc;
    }
    function parse(src, reviver, options) {
      let _reviver = void 0;
      if (typeof reviver === "function") {
        _reviver = reviver;
      } else if (options === void 0 && reviver && typeof reviver === "object") {
        options = reviver;
      }
      const doc = parseDocument(src, options);
      if (!doc)
        return null;
      doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
      if (doc.errors.length > 0) {
        if (doc.options.logLevel !== "silent")
          throw doc.errors[0];
        else
          doc.errors = [];
      }
      return doc.toJS(Object.assign({ reviver: _reviver }, options));
    }
    function stringify(value, replacer, options) {
      let _replacer = null;
      if (typeof replacer === "function" || Array.isArray(replacer)) {
        _replacer = replacer;
      } else if (options === void 0 && replacer) {
        options = replacer;
      }
      if (typeof options === "string")
        options = options.length;
      if (typeof options === "number") {
        const indent = Math.round(options);
        options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
      }
      if (value === void 0) {
        const { keepUndefined } = options ?? replacer ?? {};
        if (!keepUndefined)
          return void 0;
      }
      if (identity.isDocument(value) && !_replacer)
        return value.toString(options);
      return new Document.Document(value, _replacer, options).toString(options);
    }
    exports2.parse = parse;
    exports2.parseAllDocuments = parseAllDocuments;
    exports2.parseDocument = parseDocument;
    exports2.stringify = stringify;
  }
});

// node_modules/yaml/dist/index.js
var require_dist = __commonJS({
  "node_modules/yaml/dist/index.js"(exports2) {
    "use strict";
    var composer = require_composer();
    var Document = require_Document();
    var Schema = require_Schema();
    var errors = require_errors();
    var Alias = require_Alias();
    var identity = require_identity();
    var Pair = require_Pair();
    var Scalar = require_Scalar();
    var YAMLMap = require_YAMLMap();
    var YAMLSeq = require_YAMLSeq();
    var cst = require_cst();
    var lexer = require_lexer();
    var lineCounter = require_line_counter();
    var parser = require_parser();
    var publicApi = require_public_api();
    var visit = require_visit();
    exports2.Composer = composer.Composer;
    exports2.Document = Document.Document;
    exports2.Schema = Schema.Schema;
    exports2.YAMLError = errors.YAMLError;
    exports2.YAMLParseError = errors.YAMLParseError;
    exports2.YAMLWarning = errors.YAMLWarning;
    exports2.Alias = Alias.Alias;
    exports2.isAlias = identity.isAlias;
    exports2.isCollection = identity.isCollection;
    exports2.isDocument = identity.isDocument;
    exports2.isMap = identity.isMap;
    exports2.isNode = identity.isNode;
    exports2.isPair = identity.isPair;
    exports2.isScalar = identity.isScalar;
    exports2.isSeq = identity.isSeq;
    exports2.Pair = Pair.Pair;
    exports2.Scalar = Scalar.Scalar;
    exports2.YAMLMap = YAMLMap.YAMLMap;
    exports2.YAMLSeq = YAMLSeq.YAMLSeq;
    exports2.CST = cst;
    exports2.Lexer = lexer.Lexer;
    exports2.LineCounter = lineCounter.LineCounter;
    exports2.Parser = parser.Parser;
    exports2.parse = publicApi.parse;
    exports2.parseAllDocuments = publicApi.parseAllDocuments;
    exports2.parseDocument = publicApi.parseDocument;
    exports2.stringify = publicApi.stringify;
    exports2.visit = visit.visit;
    exports2.visitAsync = visit.visitAsync;
  }
});

// src/cli.ts
var import_node_child_process = require("node:child_process");
var import_node_util = require("node:util");

// src/api.ts
var RateLimitError = class extends Error {
  constructor(resetAt) {
    super(`GitHub API rate limit reached; it resets at ${resetAt.toISOString()}`);
    this.resetAt = resetAt;
  }
  resetAt;
};
var ApiError = class extends Error {
  constructor(status, path, message) {
    super(`GitHub API ${status} on ${path}: ${message}`);
    this.status = status;
    this.path = path;
  }
  status;
  path;
};
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var GitHubApi = class {
  constructor(opts) {
    this.opts = opts;
    this.baseUrl = (opts.baseUrl ?? "https://api.github.com").replace(/\/$/, "");
  }
  opts;
  baseUrl;
  requests = 0;
  remaining = null;
  async request(path, attempt = 0, method = "GET", body) {
    const url = path.startsWith("http") ? path : `${this.baseUrl}${path}`;
    this.requests++;
    let res;
    try {
      res = await fetch(url, {
        method,
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${this.opts.token}`,
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": this.opts.userAgent ?? "runner-cost-report",
          ...body !== void 0 ? { "Content-Type": "application/json" } : {}
        },
        ...body !== void 0 ? { body: JSON.stringify(body) } : {}
      });
    } catch (err) {
      if (attempt < 3 && method === "GET") {
        await sleep(1e3 * 2 ** attempt);
        return this.request(path, attempt + 1, method, body);
      }
      throw err;
    }
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining !== null) this.remaining = Number(remaining);
    if (res.ok) return { data: await res.json(), headers: res.headers };
    const text2 = await res.text();
    const limited = (res.status === 403 || res.status === 429) && (remaining === "0" || res.headers.has("retry-after"));
    if (limited) {
      const retryAfter = Number(res.headers.get("retry-after") ?? 0);
      const reset = Number(res.headers.get("x-ratelimit-reset") ?? 0) * 1e3;
      const waitMs = retryAfter ? retryAfter * 1e3 : Math.max(0, reset - Date.now()) + 1e3;
      const max = (this.opts.maxRateLimitWait ?? 120) * 1e3;
      if (waitMs <= max && attempt < 5) {
        this.opts.log?.(`Rate limited, waiting ${Math.ceil(waitMs / 1e3)} s`);
        await sleep(waitMs);
        return this.request(path, attempt + 1, method, body);
      }
      throw new RateLimitError(new Date(reset || Date.now() + waitMs));
    }
    if (res.status >= 500 && attempt < 3 && method === "GET") {
      await sleep(1e3 * 2 ** attempt);
      return this.request(path, attempt + 1, method, body);
    }
    let message = text2.slice(0, 300);
    try {
      message = JSON.parse(text2).message ?? message;
    } catch {
    }
    throw new ApiError(res.status, path, message);
  }
  async get(path) {
    return (await this.request(path)).data;
  }
  async send(method, path, body) {
    return (await this.request(path, 0, method, body)).data;
  }
  /**
   * Follow Link headers. `pick` extracts the items from list endpoints that wrap them
   * (e.g. { workflow_runs: [...] }). `limit` caps the number of items.
   */
  async paginate(path, pick, limit = Infinity) {
    const items = [];
    let next = path;
    while (next && items.length < limit) {
      const { data, headers } = await this.request(next);
      const page = pick ? pick(data) : data;
      items.push(...page);
      next = parseNext(headers.get("link"));
    }
    return items.slice(0, limit === Infinity ? void 0 : limit);
  }
};
function parseNext(link) {
  if (!link) return null;
  for (const part of link.split(",")) {
    const m = part.match(/<([^>]+)>;\s*rel="next"/);
    if (m?.[1]) return m[1];
  }
  return null;
}
async function mapLimit(items, concurrency, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}

// src/collect.ts
var import_yaml = __toESM(require_dist(), 1);
var DAY = 864e5;
function dynamicWorkflowName(path) {
  if (!path.startsWith("dynamic/")) return null;
  const kind = path.split("/")[1] ?? "";
  const known = {
    dependabot: "Dependabot updates",
    pages: "GitHub Pages",
    "github-code-scanning": "Code scanning (default setup)",
    copilot: "Copilot coding agent",
    "copilot-swe-agent": "Copilot coding agent"
  };
  return known[kind] ?? `GitHub ${kind.replace(/[-_]/g, " ")}`;
}
function matchesPattern(fullName, pattern) {
  const re = new RegExp(`^${pattern.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`, "i");
  return re.test(fullName) || re.test(fullName.split("/")[1] ?? "");
}
async function listRepos(api, opts) {
  let raw;
  let scope;
  if (opts.repos.length) {
    raw = await mapLimit(opts.repos, opts.concurrency, (r) => api.get(`/repos/${r}`));
    scope = opts.repos.length === 1 ? "repo" : "org";
  } else {
    try {
      raw = await api.paginate(`/orgs/${opts.owner}/repos?type=all&per_page=100`);
      scope = "org";
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 404) throw err;
      raw = await api.paginate(`/users/${opts.owner}/repos?type=owner&per_page=100`);
      scope = "user";
    }
  }
  const repos2 = raw.filter((r) => opts.repos.length > 0 || opts.includeArchived || !r.archived).filter((r) => opts.repos.length > 0 || opts.includeForks || !r.fork).filter((r) => !opts.exclude.some((p) => p && matchesPattern(r.full_name, p))).map((r) => ({
    fullName: r.full_name,
    private: r.private,
    archived: r.archived,
    defaultBranch: r.default_branch,
    pushedAt: r.pushed_at
  }));
  return { repos: repos2, scope };
}
async function listRuns(api, repo, from, to, budget) {
  const range = `${from.toISOString().slice(0, 19)}Z..${new Date(to.getTime() - 1e3).toISOString().slice(0, 19)}Z`;
  const base = `/repos/${repo}/actions/runs?status=completed&exclude_pull_requests=true&per_page=100&created=${encodeURIComponent(range)}`;
  const first = await api.get(base);
  const span = to.getTime() - from.getTime();
  if (first.total_count > 1e3 && span > 36e5) {
    const mid = new Date(from.getTime() + Math.floor(span / 2));
    const a = await listRuns(api, repo, from, mid, budget);
    const b = budget.left > 0 ? await listRuns(api, repo, mid, to, budget) : [];
    return [...a, ...b];
  }
  if (first.total_count <= first.workflow_runs.length) {
    const take = first.workflow_runs.slice(0, Math.max(0, budget.left));
    budget.left -= take.length;
    return take;
  }
  const all = await api.paginate(base, (p) => p.workflow_runs, Math.max(0, budget.left));
  budget.left -= all.length;
  return all;
}
async function listJobs(api, repo, runId) {
  const jobs = await api.paginate(
    `/repos/${repo}/actions/runs/${runId}/jobs?filter=all&per_page=100`,
    (p) => p.jobs
  );
  return jobs.map((j) => ({
    id: j.id,
    name: j.name,
    conclusion: j.conclusion,
    runAttempt: j.run_attempt ?? 1,
    createdAt: j.created_at,
    startedAt: j.started_at,
    completedAt: j.completed_at,
    labels: j.labels ?? [],
    runnerName: j.runner_name,
    runnerGroup: j.runner_group_name
  }));
}
async function readWorkflow(api, repo, path) {
  try {
    const file = await api.get(
      `/repos/${repo.fullName}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(repo.defaultBranch)}`
    );
    const text2 = file.content ? Buffer.from(file.content, file.encoding ?? "base64").toString("utf8") : "";
    return { repo: repo.fullName, path, doc: text2 ? (0, import_yaml.parse)(text2) : null };
  } catch {
    return { repo: repo.fullName, path, doc: null };
  }
}
async function collect(api, opts) {
  const log = opts.log ?? (() => {
  });
  const now = opts.now ?? /* @__PURE__ */ new Date();
  const until = new Date(Math.floor(now.getTime() / DAY) * DAY + DAY);
  const since = new Date(until.getTime() - opts.days * DAY);
  const { repos: repos2, scope } = await listRepos(api, opts);
  log(`Scanning ${repos2.length} ${repos2.length === 1 ? "repository" : "repositories"} from ${since.toISOString().slice(0, 10)}`);
  const budget = { left: opts.maxRuns };
  let truncated = null;
  const runs = [];
  const workflows2 = [];
  try {
    for (const repo of repos2) {
      if (budget.left <= 0) {
        truncated = `Stopped after ${opts.maxRuns} workflow runs (max-runs). Raise the limit for a complete picture.`;
        break;
      }
      let apiRuns;
      try {
        apiRuns = await listRuns(api, repo.fullName, since, until, budget);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
          log(`Skipping ${repo.fullName}: ${err.message}`);
          continue;
        }
        throw err;
      }
      if (budget.left <= 0 && !truncated) {
        truncated = `Stopped after ${opts.maxRuns} workflow runs (max-runs). Raise the limit for a complete picture.`;
      }
      if (!apiRuns.length) continue;
      log(`${repo.fullName}: ${apiRuns.length} runs`);
      const jobs = await mapLimit(apiRuns, opts.concurrency, (r) => listJobs(api, repo.fullName, r.id));
      apiRuns.forEach(
        (r, i) => runs.push({
          id: r.id,
          repo: repo.fullName,
          workflowName: dynamicWorkflowName(r.path) ?? r.name ?? r.path,
          workflowPath: r.path,
          event: r.event,
          branch: r.head_branch,
          attempt: r.run_attempt ?? 1,
          conclusion: r.conclusion,
          createdAt: r.created_at,
          runStartedAt: r.run_started_at,
          updatedAt: r.updated_at,
          jobs: jobs[i] ?? []
        })
      );
      const paths = [...new Set(apiRuns.map((r) => r.path))].filter((p) => p.startsWith(".github/workflows/"));
      workflows2.push(...await mapLimit(paths, opts.concurrency, (p) => readWorkflow(api, repo, p)));
    }
  } catch (err) {
    if (!(err instanceof RateLimitError)) throw err;
    truncated = `${err.message}. The report covers the data collected before that.`;
    log(truncated);
  }
  return {
    owner: opts.owner,
    scope,
    since: since.toISOString(),
    until: until.toISOString(),
    days: opts.days,
    repos: repos2,
    runs,
    workflows: workflows2,
    truncated,
    generatedAt: now.toISOString()
  };
}

// src/demo.ts
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = s * 1664525 + 1013904223 >>> 0;
    return s / 2 ** 32;
  };
}
var OWNER = "example-corp";
var repos = [
  { fullName: `${OWNER}/storefront-api`, private: true, archived: false, defaultBranch: "main", pushedAt: null },
  { fullName: `${OWNER}/storefront-web`, private: true, archived: false, defaultBranch: "main", pushedAt: null },
  { fullName: `${OWNER}/mobile-app`, private: true, archived: false, defaultBranch: "main", pushedAt: null },
  { fullName: `${OWNER}/data-pipeline`, private: true, archived: false, defaultBranch: "main", pushedAt: null },
  { fullName: `${OWNER}/platform-infra`, private: true, archived: false, defaultBranch: "main", pushedAt: null },
  { fullName: `${OWNER}/legacy-reports`, private: true, archived: false, defaultBranch: "master", pushedAt: "2025-03-02T10:00:00Z" },
  { fullName: `${OWNER}/design-system`, private: false, archived: false, defaultBranch: "main", pushedAt: null }
];
var steps = (...s) => s;
var checkout = { uses: "actions/checkout@v5" };
var workflows = [
  {
    repo: "storefront-api",
    name: "CI",
    file: "ci.yml",
    events: [["pull_request", 0.7], ["push", 0.3]],
    perDay: 34,
    jobs: [
      { name: "lint", labels: ["ubuntu-latest"], minutes: [1, 2] },
      { name: "test (postgres-16)", labels: ["ubuntu-latest"], minutes: [9, 16], failRate: 0.12 },
      { name: "test (postgres-17)", labels: ["ubuntu-latest"], minutes: [9, 16], failRate: 0.12 },
      { name: "integration", labels: ["self-hosted", "linux", "x64"], minutes: [14, 24], group: "build-farm", failRate: 0.05 }
    ],
    yaml: {
      on: { push: { branches: ["main"] }, pull_request: {} },
      jobs: {
        lint: { "runs-on": "ubuntu-latest", steps: steps(checkout, { uses: "actions/setup-node@v5", with: { "node-version": 24 } }, { run: "npm ci && npm run lint" }) },
        test: {
          "runs-on": "ubuntu-latest",
          strategy: { matrix: { db: ["postgres-16", "postgres-17"] } },
          steps: steps(checkout, { uses: "actions/setup-node@v5", with: { "node-version": 24 } }, { run: "npm ci && npm test" })
        },
        integration: { "runs-on": ["self-hosted", "linux", "x64"], steps: steps(checkout, { run: "make integration" }) }
      }
    }
  },
  {
    repo: "storefront-web",
    name: "Build and test",
    file: "build.yml",
    events: [["pull_request", 0.75], ["push", 0.25]],
    perDay: 26,
    jobs: [
      { name: "build", labels: ["ubuntu-latest"], minutes: [6, 9] },
      { name: "e2e", labels: ["ubuntu-latest"], minutes: [12, 22], failRate: 0.15 },
      { name: "visual-regression", labels: ["windows-latest"], minutes: [8, 13] }
    ],
    yaml: {
      on: ["push", "pull_request"],
      concurrency: { group: "${{ github.workflow }}-${{ github.ref }}" },
      jobs: {
        build: { "runs-on": "ubuntu-latest", "timeout-minutes": 20, steps: steps(checkout, { uses: "actions/setup-node@v5", with: { "node-version": 24, cache: "npm" } }, { run: "npm ci && npm run build" }) },
        e2e: { "runs-on": "ubuntu-latest", steps: steps(checkout, { run: "npx playwright test" }) },
        "visual-regression": { "runs-on": "windows-latest", steps: steps(checkout, { uses: "actions/setup-node@v5", with: { "node-version": 24 } }, { run: "npm ci && npm run snapshots" }) }
      }
    }
  },
  {
    repo: "storefront-web",
    name: "Label pull request",
    file: "labeler.yml",
    events: [["pull_request", 1]],
    perDay: 20,
    jobs: [{ name: "label", labels: ["ubuntu-latest"], minutes: [1, 1] }],
    yaml: { on: { pull_request: {} }, jobs: { label: { "runs-on": "ubuntu-latest", steps: steps({ uses: "actions/labeler@v6" }) } } }
  },
  {
    repo: "mobile-app",
    name: "iOS",
    file: "ios.yml",
    events: [["pull_request", 0.8], ["push", 0.2]],
    perDay: 9,
    jobs: [
      { name: "build-ios", labels: ["macos-15"], minutes: [16, 28], failRate: 0.1 },
      { name: "unit-tests", labels: ["macos-15"], minutes: [7, 11] }
    ],
    yaml: {
      on: ["push", "pull_request"],
      jobs: {
        "build-ios": { "runs-on": "macos-15", "timeout-minutes": 45, steps: steps(checkout, { run: "xcodebuild -scheme App build" }) },
        "unit-tests": { "runs-on": "macos-15", steps: steps(checkout, { uses: "actions/setup-node@v5", with: { "node-version": 24 } }, { run: "npm ci && npm run test:unit" }) }
      }
    }
  },
  {
    repo: "data-pipeline",
    name: "Pipeline tests",
    file: "tests.yml",
    events: [["pull_request", 0.6], ["push", 0.4]],
    perDay: 14,
    jobs: [
      { name: "spark-tests", labels: ["linux-16-core"], minutes: [11, 19] },
      { name: "dbt", labels: ["self-hosted", "linux", "arm64"], minutes: [5, 9], group: "arm-pool" }
    ],
    yaml: {
      on: ["push", "pull_request"],
      concurrency: { group: "${{ github.workflow }}-${{ github.ref }}", "cancel-in-progress": true },
      jobs: {
        "spark-tests": { "runs-on": "linux-16-core", "timeout-minutes": 40, steps: steps(checkout, { uses: "actions/setup-java@v5", with: { "java-version": 21, distribution: "temurin" } }, { run: "sbt test" }) },
        dbt: { "runs-on": ["self-hosted", "linux", "arm64"], "timeout-minutes": 20, steps: steps(checkout, { run: "dbt build" }) }
      }
    }
  },
  {
    repo: "platform-infra",
    name: "Terraform plan",
    file: "plan.yml",
    events: [["pull_request", 0.85], ["push", 0.15]],
    perDay: 30,
    jobs: [
      { name: "plan (staging)", labels: ["self-hosted", "linux", "x64"], minutes: [4, 9], group: "build-farm" },
      { name: "plan (production)", labels: ["self-hosted", "linux", "x64"], minutes: [4, 9], group: "build-farm" }
    ],
    yaml: {
      on: ["push", "pull_request"],
      jobs: { plan: { "runs-on": ["self-hosted", "linux", "x64"], strategy: { matrix: { env: ["staging", "production"] } }, steps: steps(checkout, { run: "terraform plan" }) } }
    }
  },
  {
    repo: "storefront-api",
    name: "Container images",
    file: "images.yml",
    events: [["push", 0.5], ["pull_request", 0.5]],
    perDay: 22,
    jobs: [
      { name: "build (amd64)", labels: ["self-hosted", "linux", "x64"], minutes: [16, 26], group: "build-farm" },
      { name: "build (arm64)", labels: ["self-hosted", "linux", "arm64"], minutes: [18, 30], group: "arm-pool" }
    ],
    yaml: {
      on: ["push", "pull_request"],
      jobs: {
        build: {
          "runs-on": ["self-hosted", "linux", "${{ matrix.arch }}"],
          strategy: { matrix: { arch: ["x64", "arm64"] } },
          steps: steps(checkout, { uses: "docker/setup-buildx-action@v3" }, { uses: "docker/build-push-action@v6" })
        }
      }
    }
  },
  {
    repo: "platform-infra",
    name: "Nightly drift check",
    file: "drift.yml",
    events: [["schedule", 1]],
    perDay: 1,
    jobs: [{ name: "drift", labels: ["self-hosted", "linux", "x64"], minutes: [25, 40], group: "build-farm" }],
    yaml: { on: { schedule: [{ cron: "0 2 * * *" }] }, jobs: { drift: { "runs-on": ["self-hosted", "linux", "x64"], steps: steps(checkout, { run: "terraform plan -detailed-exitcode" }) } } }
  },
  {
    repo: "legacy-reports",
    name: "Hourly export",
    file: "export.yml",
    events: [["schedule", 1]],
    perDay: 24,
    jobs: [{ name: "export", labels: ["ubuntu-latest"], minutes: [3, 5] }],
    yaml: { on: { schedule: [{ cron: "0 * * * *" }] }, jobs: { export: { "runs-on": "ubuntu-latest", steps: steps(checkout, { run: "./export.sh" }) } } }
  },
  {
    repo: "design-system",
    name: "Storybook",
    file: "storybook.yml",
    events: [["pull_request", 0.7], ["push", 0.3]],
    perDay: 11,
    jobs: [
      { name: "build", labels: ["ubuntu-latest"], minutes: [5, 8] },
      { name: "chromatic", labels: ["self-hosted", "linux", "x64"], minutes: [6, 10], group: "build-farm" }
    ],
    yaml: { on: ["push", "pull_request"], jobs: { build: { "runs-on": "ubuntu-latest", steps: steps(checkout, { run: "npm ci && npm run build-storybook" }) } } }
  }
];
function demoDataset(now = /* @__PURE__ */ new Date("2026-11-28T12:00:00Z"), days = 30) {
  const rand = rng(20261128);
  const DAY2 = 864e5;
  const until = new Date(Math.floor(now.getTime() / DAY2) * DAY2 + DAY2);
  const since = new Date(until.getTime() - days * DAY2);
  const runs = [];
  let runId = 9e8;
  let jobId = 5e10;
  const activeRepos = repos.map((r) => ({ ...r, pushedAt: r.pushedAt ?? new Date(now.getTime() - DAY2).toISOString() }));
  for (let d = 0; d < days; d++) {
    const dayStart = since.getTime() + d * DAY2;
    const weekday = new Date(dayStart).getUTCDay();
    const weekend = weekday === 0 || weekday === 6;
    for (const wf of workflows) {
      const scheduled = wf.events[0][0] === "schedule";
      const count = scheduled ? wf.perDay : Math.round(wf.perDay * (weekend ? 0.15 : 0.8 + rand() * 0.5));
      for (let i = 0; i < count; i++) {
        const roll = rand();
        let acc = 0;
        let event = wf.events[0][0];
        for (const [e, p] of wf.events) {
          acc += p;
          if (roll <= acc) {
            event = e;
            break;
          }
        }
        const created = scheduled ? dayStart + i * DAY2 / count + 6e4 : dayStart + (8 + rand() * 10) * 36e5;
        const branch = event === "pull_request" ? `feature/${["checkout", "search", "auth", "billing", "cart"][Math.floor(rand() * 5)]}` : "main";
        const attempt = rand() < 0.05 ? 2 : 1;
        const jobs = [];
        let end = created;
        for (let a = 1; a <= attempt; a++) {
          const attemptStart = a === 1 ? created : end + 6e5;
          for (const spec of wf.jobs) {
            const queue = spec.labels.includes("self-hosted") ? 2e4 + rand() * 24e4 : 5e3 + rand() * 25e3;
            const [lo, hi] = spec.minutes;
            let secs = (lo + rand() * (hi - lo)) * 60;
            let failed = a < attempt ? rand() < 0.8 : rand() < (spec.failRate ?? 0.03) * 0.5;
            if (spec.name === "e2e" && rand() < 0.02) {
              secs = 180 * 60;
              failed = true;
            }
            const start = attemptStart + queue;
            const stop = start + secs * 1e3;
            end = Math.max(end, stop);
            jobs.push({
              id: jobId++,
              name: spec.name,
              conclusion: failed ? "failure" : "success",
              runAttempt: a,
              createdAt: new Date(attemptStart).toISOString(),
              startedAt: new Date(start).toISOString(),
              completedAt: new Date(stop).toISOString(),
              labels: spec.labels,
              runnerName: spec.labels.includes("self-hosted") ? `${spec.group}-${Math.floor(rand() * 8) + 1}` : `GitHub Actions ${Math.floor(rand() * 900) + 100}`,
              runnerGroup: spec.group ?? "GitHub Actions"
            });
          }
        }
        if (created >= until.getTime()) continue;
        runs.push({
          id: runId++,
          repo: `${OWNER}/${wf.repo}`,
          workflowName: wf.name,
          workflowPath: `.github/workflows/${wf.file}`,
          event,
          branch,
          attempt,
          conclusion: jobs.some((j) => j.runAttempt === attempt && j.conclusion === "failure") ? "failure" : "success",
          createdAt: new Date(created).toISOString(),
          runStartedAt: new Date(created).toISOString(),
          updatedAt: new Date(end).toISOString(),
          jobs
        });
      }
    }
  }
  const files = workflows.map((w) => ({ repo: `${OWNER}/${w.repo}`, path: `.github/workflows/${w.file}`, doc: w.yaml }));
  return {
    owner: OWNER,
    scope: "org",
    since: since.toISOString(),
    until: until.toISOString(),
    days,
    repos: activeRepos,
    runs,
    workflows: files,
    truncated: null,
    generatedAt: now.toISOString(),
    demo: true
  };
}

// src/format.ts
function usd(n, opts = {}) {
  const cents = opts.cents ?? Math.abs(n) < 1e3;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0
  });
}
function int(n) {
  return Math.round(n).toLocaleString("en-US");
}
function pct(n, digits = 0) {
  return `${(n * 100).toFixed(digits)}%`;
}
function duration(seconds) {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  const h = Math.floor(seconds / 3600);
  const m = Math.round(seconds % 3600 / 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}
function day(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function cell(s) {
  return escapeHtml(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

// src/rates.ts
var RATES_SOURCE = "https://docs.github.com/en/billing/reference/actions-runner-pricing";
var RATES_EFFECTIVE = "2026-01-01";
var RATES_CHECKED = "2026-11-28";
var PROPOSED_SELF_HOSTED_FEE = 2e-3;
var FEE_SOURCE = "https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/";
var sku = (id, name, os, arch, cores, perMinute, larger = false, gpu = false) => ({ id, name, os, arch, cores, perMinute, larger, ...gpu ? { gpu } : {} });
var SKUS = Object.fromEntries(
  [
    // Standard runners
    sku("linux_1", "Linux 1-core x64 (slim)", "linux", "x64", 1, 2e-3),
    sku("linux_2", "Linux 2-core x64", "linux", "x64", 2, 6e-3),
    sku("linux_2_arm", "Linux 2-core arm64", "linux", "arm64", 2, 5e-3),
    sku("windows_2", "Windows 2-core x64", "windows", "x64", 2, 0.01),
    sku("windows_2_arm", "Windows 2-core arm64", "windows", "arm64", 2, 0.01),
    sku("macos", "macOS 3/4-core", "macos", "arm64", 4, 0.062),
    // Larger runners, x64
    sku("linux_4", "Linux 4-core x64", "linux", "x64", 4, 0.012, true),
    sku("linux_8", "Linux 8-core x64", "linux", "x64", 8, 0.022, true),
    sku("linux_16", "Linux 16-core x64", "linux", "x64", 16, 0.042, true),
    sku("linux_32", "Linux 32-core x64", "linux", "x64", 32, 0.082, true),
    sku("linux_64", "Linux 64-core x64", "linux", "x64", 64, 0.162, true),
    sku("linux_96", "Linux 96-core x64", "linux", "x64", 96, 0.252, true),
    sku("windows_4", "Windows 4-core x64", "windows", "x64", 4, 0.022, true),
    sku("windows_8", "Windows 8-core x64", "windows", "x64", 8, 0.042, true),
    sku("windows_16", "Windows 16-core x64", "windows", "x64", 16, 0.082, true),
    sku("windows_32", "Windows 32-core x64", "windows", "x64", 32, 0.162, true),
    sku("windows_64", "Windows 64-core x64", "windows", "x64", 64, 0.322, true),
    sku("windows_96", "Windows 96-core x64", "windows", "x64", 96, 0.552, true),
    sku("macos_l", "macOS 12-core (large)", "macos", "x64", 12, 0.077, true),
    // Larger runners, arm64
    sku("linux_4_arm", "Linux 4-core arm64", "linux", "arm64", 4, 8e-3, true),
    sku("linux_8_arm", "Linux 8-core arm64", "linux", "arm64", 8, 0.014, true),
    sku("linux_16_arm", "Linux 16-core arm64", "linux", "arm64", 16, 0.026, true),
    sku("linux_32_arm", "Linux 32-core arm64", "linux", "arm64", 32, 0.05, true),
    sku("linux_64_arm", "Linux 64-core arm64", "linux", "arm64", 64, 0.098, true),
    sku("windows_4_arm", "Windows 4-core arm64", "windows", "arm64", 4, 0.014, true),
    sku("windows_8_arm", "Windows 8-core arm64", "windows", "arm64", 8, 0.026, true),
    sku("windows_16_arm", "Windows 16-core arm64", "windows", "arm64", 16, 0.05, true),
    sku("windows_32_arm", "Windows 32-core arm64", "windows", "arm64", 32, 0.098, true),
    sku("windows_64_arm", "Windows 64-core arm64", "windows", "arm64", 64, 0.194, true),
    sku("macos_xl", "macOS 5-core M2 Pro (xlarge)", "macos", "arm64", 5, 0.102, true),
    // GPU
    sku("linux_4_gpu", "Linux 4-core GPU", "linux", "x64", 4, 0.052, true, true),
    sku("windows_4_gpu", "Windows 4-core GPU", "windows", "x64", 4, 0.102, true, true)
  ].map((s) => [s.id, s])
);
function rate(id) {
  const s = SKUS[id];
  if (!s) throw new Error(`Unknown runner SKU "${id}". Known: ${Object.keys(SKUS).join(", ")}`);
  return s;
}
function standardSku(os, arch) {
  if (os === "macos") return "macos";
  if (os === "windows") return arch === "arm64" ? "windows_2_arm" : "windows_2";
  return arch === "arm64" ? "linux_2_arm" : "linux_2";
}
var PLAN_INCLUDED_MINUTES = {
  free: 2e3,
  pro: 3e3,
  team: 3e3,
  enterprise: 5e4,
  none: 0
};
var INCLUDED_MULTIPLIER = { linux: 1, windows: 2, macos: 10 };

// src/classify.ts
var HOSTED_GROUP = "GitHub Actions";
var HOSTED_LABELS = [
  [/^ubuntu-slim$/, "linux_1"],
  [/^ubuntu-(latest|\d+\.\d+)-arm$/, "linux_2_arm"],
  [/^ubuntu-(latest|\d+\.\d+)$/, "linux_2"],
  [/^windows-11-arm$/, "windows_2_arm"],
  [/^windows-(latest|\d+)$/, "windows_2"],
  [/^macos-(latest|\d+)-xlarge$/, "macos_xl"],
  [/^macos-(latest|\d+)-large$/, "macos_l"],
  [/^macos-(latest|\d+)(-intel)?$/, "macos"]
];
function hostedSkuForLabel(label) {
  const l = label.toLowerCase();
  for (const [re, id] of HOSTED_LABELS) if (re.test(l)) return id;
  return null;
}
function detectOs(labels) {
  const all = labels.join(" ").toLowerCase();
  if (/\b(macos|osx|darwin|mac)\b/.test(all) || all.includes("macos")) return "macos";
  if (all.includes("windows") || /\bwin\b/.test(all)) return "windows";
  if (all.includes("linux") || all.includes("ubuntu") || all.includes("debian")) return "linux";
  return null;
}
function detectArch(labels) {
  const all = labels.join(" ").toLowerCase();
  return /\b(arm64|arm|aarch64)\b|-arm\b/.test(all) ? "arm64" : "x64";
}
function guessLargerSku(labels) {
  const all = labels.join(" ").toLowerCase();
  const os = detectOs(labels) ?? "linux";
  const arch = detectArch(labels);
  const gpu = /\bgpu\b/.test(all);
  const m = all.match(/(\d+)[\s_-]*(?:core|cores|cpu|vcpu)\b/);
  if (gpu) return os === "windows" ? "windows_4_gpu" : "linux_4_gpu";
  if (os === "macos") return all.includes("xlarge") ? "macos_xl" : "macos_l";
  if (!m?.[1]) return null;
  const id = `${os}_${m[1]}${arch === "arm64" ? "_arm" : ""}`;
  return SKUS[id] ? id : null;
}
function classify(job, runnerMap = {}) {
  const labels = job.labels ?? [];
  for (const label of labels) {
    const mapped = runnerMap[label] ?? runnerMap[label.toLowerCase()];
    if (!mapped) continue;
    if (mapped === "self-hosted") return selfHosted(job, labels);
    const s = SKUS[mapped];
    if (s) {
      return { kind: s.larger ? "larger" : "standard", sku: s.id, os: s.os, arch: s.arch, label: s.name, guessed: false };
    }
  }
  if (labels.some((l) => l.toLowerCase() === "self-hosted")) return selfHosted(job, labels);
  for (const label of labels) {
    const id = hostedSkuForLabel(label);
    if (id) {
      const s = SKUS[id];
      return { kind: s.larger ? "larger" : "standard", sku: id, os: s.os, arch: s.arch, label: s.name, guessed: false };
    }
  }
  const hosted = (job.runnerName ?? "").startsWith("GitHub Actions") || job.runnerGroup === HOSTED_GROUP;
  if (hosted) {
    const id = guessLargerSku(labels);
    if (id) {
      const s = SKUS[id];
      return { kind: "larger", sku: id, os: s.os, arch: s.arch, label: s.name, guessed: true };
    }
    const os = detectOs(labels) ?? "linux";
    const arch = detectArch(labels);
    const fallback = standardSku(os, arch);
    return { kind: "larger", sku: fallback, os, arch, label: `${labels.join(", ") || "unknown"} (size unknown)`, guessed: true };
  }
  return selfHosted(job, labels);
}
function selfHosted(job, labels) {
  const detected = detectOs(labels);
  const os = detected ?? "linux";
  const arch = detectArch(labels);
  const group = job.runnerGroup && job.runnerGroup !== HOSTED_GROUP ? job.runnerGroup : null;
  const custom = labels.filter((l) => !["self-hosted", "linux", "windows", "macos", "x64", "arm64", "arm"].includes(l.toLowerCase()));
  const label = group ?? (custom.length ? custom.join(", ") : "self-hosted");
  return { kind: "self-hosted", sku: standardSku(os, arch), os, arch, label, guessed: detected === null };
}

// src/analyze.ts
var NOT_RUN = /* @__PURE__ */ new Set(["skipped"]);
function jobSeconds(job) {
  if (!job.startedAt || !job.completedAt || NOT_RUN.has(job.conclusion ?? "")) return 0;
  const s = (Date.parse(job.completedAt) - Date.parse(job.startedAt)) / 1e3;
  return Number.isFinite(s) && s > 0 ? s : 0;
}
function billableMinutes(seconds) {
  return seconds > 0 ? Math.ceil(seconds / 60) : 0;
}
function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p / 100 * sorted.length) - 1));
  return sorted[i];
}
var emptyKinds = () => ({ standard: 0, larger: 0, "self-hosted": 0 });
function analyze(data, settings) {
  const privacy = new Map(data.repos.map((r) => [r.fullName, r.private]));
  const billed = [];
  const guessed = /* @__PURE__ */ new Set();
  for (const run of data.runs) {
    const isPrivate = privacy.get(run.repo) ?? true;
    for (const job of run.jobs) {
      const seconds = jobSeconds(job);
      if (seconds <= 0) continue;
      const runner = classify(job, settings.runnerMap);
      if (runner.guessed && runner.kind !== "self-hosted") guessed.add(job.labels.join(", "));
      const minutes = billableMinutes(seconds);
      const perMinute = rate(runner.sku).perMinute;
      const hostedPaid = runner.kind === "larger" || runner.kind === "standard" && isPrivate;
      const cost = hostedPaid ? minutes * perMinute : 0;
      const fee = runner.kind === "self-hosted" && isPrivate ? minutes * settings.feePerMinute : 0;
      const hostedEquivalent = runner.kind === "self-hosted" && isPrivate ? minutes * perMinute : 0;
      const queued = job.createdAt && job.startedAt ? (Date.parse(job.startedAt) - Date.parse(job.createdAt)) / 1e3 : null;
      billed.push({
        run,
        job,
        runner,
        private: isPrivate,
        minutes,
        seconds,
        queueSeconds: queued !== null && queued >= 0 ? queued : null,
        cost,
        fee,
        hostedEquivalent
      });
    }
  }
  const totals = {
    jobs: billed.length,
    runs: new Set(billed.map((b) => b.run.id)).size,
    minutes: emptyKinds(),
    freeMinutes: 0,
    freeValue: 0,
    feeMinutes: 0,
    publicSelfHostedMinutes: 0,
    grossCost: 0,
    standardCost: 0,
    largerCost: 0,
    fee: 0,
    hostedEquivalent: 0
  };
  let weighted = 0;
  for (const b of billed) {
    totals.minutes[b.runner.kind] += b.minutes;
    totals.grossCost += b.cost;
    totals.fee += b.fee;
    totals.hostedEquivalent += b.hostedEquivalent;
    if (b.runner.kind === "standard") {
      if (b.private) {
        totals.standardCost += b.cost;
        weighted += b.minutes * INCLUDED_MULTIPLIER[b.runner.os];
      } else {
        totals.freeMinutes += b.minutes;
        totals.freeValue += b.minutes * rate(b.runner.sku).perMinute;
      }
    }
    if (b.runner.kind === "larger") totals.largerCost += b.cost;
    if (b.runner.kind === "self-hosted") {
      if (b.private) totals.feeMinutes += b.minutes;
      else totals.publicSelfHostedMinutes += b.minutes;
    }
  }
  const factor = 30 / data.days;
  const included = settings.includedMinutes ?? PLAN_INCLUDED_MINUTES[settings.plan];
  const weightedMonthly = weighted * factor;
  const coveredShare = weightedMonthly > 0 ? Math.min(1, included / weightedMonthly) : 0;
  const leftover = Math.max(0, included - weightedMonthly);
  const feeMinutesMonthly = totals.feeMinutes * factor;
  const ownCost = settings.selfHostedMonthlyCost;
  const shMonthly = (totals.feeMinutes + totals.publicSelfHostedMinutes) * factor;
  const monthly = {
    factor,
    grossCost: totals.grossCost * factor,
    includedMinutes: included,
    weightedMinutes: weightedMonthly,
    coveredShare,
    netCost: (totals.standardCost * (1 - coveredShare) + totals.largerCost) * factor,
    fee: totals.fee * factor,
    feeAfterAllowance: Math.max(0, feeMinutesMonthly - leftover) * settings.feePerMinute,
    feeMinutes: feeMinutesMonthly,
    selfHostedMinutes: shMonthly,
    hostedEquivalent: totals.hostedEquivalent * factor,
    ownCost,
    ownCostPerMinute: ownCost !== null && shMonthly > 0 ? ownCost / shMonthly : null
  };
  const group = (keyOf, labelOf, repoOf) => {
    const map = /* @__PURE__ */ new Map();
    for (const b of billed) {
      const key = keyOf(b);
      if (key === null) continue;
      let g = map.get(key);
      if (!g) {
        g = { key, label: labelOf(b), minutes: 0, cost: 0, fee: 0, jobs: 0, runs: 0, runIds: /* @__PURE__ */ new Set(), ...repoOf ? { repo: repoOf(b) } : {} };
        map.set(key, g);
      }
      g.minutes += b.minutes;
      g.cost += b.cost;
      g.fee += b.fee;
      g.jobs++;
      g.runIds.add(b.run.id);
    }
    return [...map.values()].map(({ runIds, ...g }) => ({ ...g, runs: runIds.size })).sort((a, b) => b.cost + b.fee - (a.cost + a.fee) || b.minutes - a.minutes);
  };
  const byRepo = group((b) => b.run.repo, (b) => b.run.repo);
  const byWorkflow = group(
    (b) => `${b.run.repo}:${b.run.workflowPath}`,
    (b) => b.run.workflowName,
    (b) => b.run.repo
  );
  const byRunner = group(
    (b) => b.runner.kind === "self-hosted" ? `self-hosted:${b.runner.os}-${b.runner.arch}` : b.runner.sku,
    (b) => b.runner.kind === "self-hosted" ? `Self-hosted ${osName(b.runner.os)} ${b.runner.arch}` : rate(b.runner.sku).name
  );
  const bySelfHostedGroup = group(
    (b) => b.runner.kind === "self-hosted" ? b.runner.label : null,
    (b) => b.runner.label
  );
  const days = /* @__PURE__ */ new Map();
  const start = Date.parse(data.since);
  for (let t = start; t < Date.parse(data.until); t += 864e5) {
    const day2 = new Date(t).toISOString().slice(0, 10);
    days.set(day2, { day: day2, cost: 0, fee: 0, minutes: emptyKinds() });
  }
  for (const b of billed) {
    const day2 = (b.job.startedAt ?? b.run.createdAt).slice(0, 10);
    const d = days.get(day2);
    if (!d) continue;
    d.cost += b.cost;
    d.fee += b.fee;
    d.minutes[b.runner.kind] += b.minutes;
  }
  const queue = { standard: null, larger: null, "self-hosted": null };
  for (const kind of Object.keys(queue)) {
    const q = billed.filter((b) => b.runner.kind === kind && b.queueSeconds !== null).map((b) => b.queueSeconds).sort((a, b) => a - b);
    if (q.length) queue[kind] = { p50: percentile(q, 50), p95: percentile(q, 95), jobs: q.length };
  }
  return {
    settings,
    billed,
    totals,
    monthly,
    byRepo,
    byWorkflow,
    byRunner,
    bySelfHostedGroup,
    daily: [...days.values()],
    queue,
    guessedRunners: [...guessed]
  };
}
function osName(os) {
  return os === "macos" ? "macOS" : os === "windows" ? "Windows" : "Linux";
}

// src/rules.ts
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function workflowIndex(data) {
  return new Map(data.workflows.map((w) => [`${w.repo}:${w.path}`, w]));
}
function jobsOf(doc) {
  const jobs = doc["jobs"];
  return isObj(jobs) ? jobs : {};
}
function findJobDef(doc, apiName) {
  const jobs = jobsOf(doc);
  const base = apiName.replace(/\s*\(.*\)\s*$/, "").trim();
  for (const [id, def] of Object.entries(jobs)) {
    const name = typeof def["name"] === "string" ? def["name"] : id;
    if (name === apiName || name === base || id === base) return def;
    if (name.includes("${{")) {
      const prefix = name.split("${{")[0].trim();
      if (prefix && apiName.startsWith(prefix)) return def;
    }
  }
  const last = base.split(" / ").pop();
  if (last && last !== base) return findJobDef(doc, last);
  return null;
}
var text = (v) => {
  try {
    return JSON.stringify(v ?? "").toLowerCase();
  } catch {
    return "";
  }
};
function severityFor(savings, feeSavings) {
  const s = Math.max(savings ?? 0, feeSavings);
  if (s >= 50) return "high";
  if (s >= 5) return "medium";
  return "low";
}
function perWorkflow(a, filter, saving, detail) {
  const map = /* @__PURE__ */ new Map();
  for (const b of a.billed) {
    if (!filter(b)) continue;
    const key = `${b.run.repo}:${b.run.workflowPath}`;
    const g = map.get(key) ?? { jobs: [], savings: 0, feeSavings: 0 };
    const s = saving(b);
    g.jobs.push(b);
    g.savings += s.savings * a.monthly.factor;
    g.feeSavings += s.feeSavings * a.monthly.factor;
    map.set(key, g);
  }
  return [...map.values()].map((g) => ({
    repo: g.jobs[0].run.repo,
    workflow: g.jobs[0].run.workflowName,
    path: g.jobs[0].run.workflowPath,
    detail: detail(g.jobs),
    savings: g.savings,
    feeSavings: g.feeSavings
  })).filter((i) => i.savings + i.feeSavings >= 0.01).sort((x, y) => y.savings + y.feeSavings - (x.savings + x.feeSavings));
}
function finding(f) {
  if (!f.items.length) return null;
  const { estimate = true, ...rest } = f;
  const savings = estimate ? f.items.reduce((s, i) => s + i.savings, 0) : null;
  const feeSavings = estimate ? f.items.reduce((s, i) => s + i.feeSavings, 0) : 0;
  if (estimate && (savings ?? 0) < 0.01 && feeSavings < 0.01) return null;
  return { ...rest, savings, feeSavings, severity: severityFor(savings, feeSavings) };
}
var plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
function cancelSuperseded(data, a) {
  const index = workflowIndex(data);
  const defaults = new Map(data.repos.map((r) => [r.fullName, r.defaultBranch]));
  const hasCancel = (w) => {
    if (!w || !isObj(w.doc)) return true;
    const doc = w.doc;
    const top = doc["concurrency"];
    if (isObj(top) && top["cancel-in-progress"]) return true;
    return Object.values(jobsOf(doc)).some((j) => isObj(j["concurrency"]) && j["concurrency"]["cancel-in-progress"]);
  };
  const groups = /* @__PURE__ */ new Map();
  for (const run of data.runs) {
    const relevant = run.event === "pull_request" || run.event === "push" && run.branch !== defaults.get(run.repo);
    if (!relevant || !run.branch) continue;
    const key = `${run.repo}:${run.workflowPath}:${run.branch}`;
    groups.set(key, [...groups.get(key) ?? [], run]);
  }
  const supersededAt = /* @__PURE__ */ new Map();
  for (const runs of groups.values()) {
    runs.sort((x, y) => Date.parse(x.createdAt) - Date.parse(y.createdAt));
    for (let i = 0; i < runs.length - 1; i++) {
      const next = Date.parse(runs[i + 1].createdAt);
      if (next < Date.parse(runs[i].updatedAt)) supersededAt.set(runs[i].id, next);
    }
  }
  const items = perWorkflow(
    a,
    (b) => supersededAt.has(b.run.id) && !hasCancel(index.get(`${b.run.repo}:${b.run.workflowPath}`)),
    (b) => {
      const cut = supersededAt.get(b.run.id);
      const start = Math.max(Date.parse(b.job.startedAt), cut);
      const wasted = Math.max(0, Date.parse(b.job.completedAt) - start) / 6e4;
      const share2 = b.minutes > 0 ? Math.min(1, wasted / b.minutes) : 0;
      return { savings: b.cost * share2, feeSavings: b.fee * share2 };
    },
    (jobs) => `${plural(new Set(jobs.map((j) => j.run.id)).size, "run")} kept running after a newer commit arrived`
  );
  return finding({
    id: "cancel-superseded",
    title: "Cancel runs that a newer commit has made obsolete",
    summary: "These workflows keep running on pull requests and feature branches after a new push. The older run is thrown away, but its minutes are billed.",
    confidence: "high",
    items,
    fix: [
      "concurrency:",
      "  group: ${{ github.workflow }}-${{ github.head_ref || github.ref }}",
      "  cancel-in-progress: ${{ github.event_name == 'pull_request' }}"
    ].join("\n"),
    docs: "https://docs.github.com/en/actions/using-jobs/using-concurrency"
  });
}
function jobTimeouts(data, a) {
  const index = workflowIndex(data);
  const typical = /* @__PURE__ */ new Map();
  const byJob = /* @__PURE__ */ new Map();
  for (const b of a.billed) {
    if (b.job.conclusion !== "success") continue;
    const key = `${b.run.repo}:${b.run.workflowPath}:${b.job.name}`;
    byJob.set(key, [...byJob.get(key) ?? [], b.seconds]);
  }
  for (const [k, v] of byJob) {
    v.sort((x, y) => x - y);
    typical.set(k, v[Math.floor(v.length / 2)]);
  }
  const items = perWorkflow(
    a,
    (b) => {
      if (b.job.conclusion === "success") return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc, b.job.name);
      if (!def || def["timeout-minutes"] !== void 0) return false;
      const median = typical.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`);
      return median !== void 0 && b.seconds > Math.max(3 * median, median + 1800);
    },
    (b) => {
      const median = typical.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`);
      const limit = 2 * median + 300;
      const share2 = Math.max(0, (b.seconds - limit) / b.seconds);
      return { savings: b.cost * share2, feeSavings: b.fee * share2 };
    },
    (jobs) => {
      const longest = Math.max(...jobs.map((j) => j.seconds));
      return `${plural(jobs.length, "job")} ran far longer than usual before failing (longest ${Math.round(longest / 60)} min)`;
    }
  );
  return finding({
    id: "job-timeouts",
    title: "Set timeout-minutes on jobs that can hang",
    summary: "Without timeout-minutes a stuck job runs for up to 6 hours. These jobs have no timeout and some runs went far beyond their usual duration.",
    confidence: "high",
    items,
    fix: ["jobs:", "  build:", "    timeout-minutes: 30  # about 2x the usual duration"].join("\n"),
    docs: "https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions#jobsjob_idtimeout-minutes"
  });
}
var APPLE = /xcode|xcrun|swift|cocoapods|pod install|fastlane|ios|simulator|notar|codesign|\.dmg|\.app\b|apple|testflight|carthage|macos|darwin|brew /;
var WINDOWS = /pwsh|powershell|\bcmd\b|msbuild|\.exe|choco|vcpkg|windows|msvc|signtool|wix|\.bat|\.ps1|visual studio|vstest|win32|win64/;
function platformMove(data, a, os) {
  const index = workflowIndex(data);
  const pattern = os === "macos" ? APPLE : WINDOWS;
  const linux = rate("linux_2").perMinute;
  const items = perWorkflow(
    a,
    (b) => {
      if (b.runner.kind === "self-hosted" || b.runner.os !== os || b.cost <= 0) return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc, b.job.name);
      if (!def) return false;
      const strategy = text(def["strategy"]);
      if (/macos|windows|ubuntu/.test(strategy) && /ubuntu|linux/.test(strategy)) return false;
      return !pattern.test(text(def["steps"])) && !pattern.test(text(def["name"]));
    },
    (b) => ({ savings: b.minutes * Math.max(0, rate(b.runner.sku).perMinute - linux), feeSavings: 0 }),
    (jobs) => `${plural(jobs.reduce((s, j) => s + j.minutes, 0), "minute")} on ${os === "macos" ? "macOS" : "Windows"} with no platform-specific steps found`
  );
  const name = os === "macos" ? "macOS" : "Windows";
  return finding({
    id: `${os}-to-linux`,
    title: `Run ${name} jobs on Linux where the platform is not needed`,
    summary: `${name} minutes cost ${os === "macos" ? "about 10x" : "about 1.7x"} the Linux rate. None of the steps in these jobs look ${name}-specific; check them and switch runs-on if they pass on Linux.`,
    confidence: "medium",
    items,
    fix: `runs-on: ubuntu-latest  # was ${os === "macos" ? "macos-latest" : "windows-latest"}`
  });
}
function linuxArm(_data, a) {
  const diff = rate("linux_2").perMinute - rate("linux_2_arm").perMinute;
  const items = perWorkflow(
    a,
    (b) => b.runner.sku === "linux_2" && b.cost > 0,
    (b) => ({ savings: b.minutes * diff, feeSavings: 0 }),
    (jobs) => `${plural(jobs.reduce((s, j) => s + j.minutes, 0), "minute")} on Linux x64`
  );
  return finding({
    id: "linux-arm64",
    title: "Move Linux x64 jobs to arm64 runners",
    summary: "Linux arm64 runners are about 17% cheaper per minute and often faster. Most interpreted languages and multi-arch container images work unchanged.",
    confidence: "medium",
    items,
    fix: "runs-on: ubuntu-24.04-arm  # was ubuntu-latest"
  });
}
function slimRunner(data, a) {
  const index = workflowIndex(data);
  const diff = rate("linux_2").perMinute - rate("linux_1").perMinute;
  const longest = /* @__PURE__ */ new Map();
  for (const b of a.billed) {
    const key = `${b.run.repo}:${b.run.workflowPath}:${b.job.name}`;
    longest.set(key, Math.max(longest.get(key) ?? 0, b.seconds));
  }
  const items = perWorkflow(
    a,
    (b) => {
      if (b.runner.sku !== "linux_2" || b.cost <= 0) return false;
      if ((longest.get(`${b.run.repo}:${b.run.workflowPath}:${b.job.name}`) ?? Infinity) > 300) return false;
      const w = index.get(`${b.run.repo}:${b.run.workflowPath}`);
      if (!w || !isObj(w.doc)) return false;
      const def = findJobDef(w.doc, b.job.name);
      if (!def || def["services"] || def["container"]) return false;
      return !/docker|buildx|compose|qemu/.test(text(def["steps"]));
    },
    (b) => ({ savings: b.minutes * diff, feeSavings: 0 }),
    (jobs) => `${plural(new Set(jobs.map((j) => j.job.name)).size, "short job")} (all under 5 min, no containers)`
  );
  return finding({
    id: "ubuntu-slim",
    title: "Use the 1-core ubuntu-slim runner for short, light jobs",
    summary: "Linting, labelling and notification jobs rarely need two cores. ubuntu-slim costs a third of the standard Linux rate (jobs are limited to 15 minutes and cannot run Docker).",
    confidence: "medium",
    items,
    fix: "runs-on: ubuntu-slim  # was ubuntu-latest"
  });
}
function reruns(_data, a) {
  const items = perWorkflow(
    a,
    (b) => b.job.runAttempt < b.run.attempt && b.job.conclusion !== "success",
    (b) => ({ savings: b.cost, feeSavings: b.fee }),
    (jobs) => `${plural(jobs.length, "failed job")} re-run by hand`
  );
  return finding({
    id: "reruns",
    title: "Fix flaky jobs that get re-run",
    summary: "Every re-run pays for the failed attempt as well. Jobs that are re-run often usually have flaky tests, network calls without retries or race conditions.",
    confidence: "high",
    items,
    fix: [
      "# Retry only the flaky step, not the whole job, for example:",
      "- uses: nick-fields/retry@v3",
      "  with:",
      "    max_attempts: 2",
      "    timeout_minutes: 10",
      "    command: npm test"
    ].join("\n")
  });
}
function idleSchedules(data, a) {
  const idle = new Set(
    data.repos.filter((r) => !r.pushedAt || Date.parse(r.pushedAt) < Date.parse(data.since)).map((r) => r.fullName)
  );
  const items = perWorkflow(
    a,
    (b) => b.run.event === "schedule" && idle.has(b.run.repo),
    (b) => ({ savings: b.cost, feeSavings: b.fee }),
    (jobs) => `${plural(new Set(jobs.map((j) => j.run.id)).size, "scheduled run")}, no pushes to the repository in the period`
  );
  return finding({
    id: "idle-schedules",
    title: "Pause scheduled workflows in inactive repositories",
    summary: "These repositories had no pushes in the period, yet their scheduled workflows kept running.",
    confidence: "medium",
    items,
    fix: "gh workflow disable <workflow> --repo <owner/name>"
  });
}
function dependencyCache(data, a) {
  const cost = new Map(a.byWorkflow.map((w) => [w.key, w.cost + w.fee]));
  const items = [];
  for (const w of data.workflows) {
    if (!isObj(w.doc)) continue;
    const missing = /* @__PURE__ */ new Set();
    for (const def of Object.values(jobsOf(w.doc))) {
      const steps2 = Array.isArray(def["steps"]) ? def["steps"] : [];
      if (steps2.some((s) => typeof s["uses"] === "string" && /^actions\/cache(\/restore)?@/.test(s["uses"]))) continue;
      for (const s of steps2) {
        const uses = typeof s["uses"] === "string" ? s["uses"] : "";
        const m = uses.match(/^actions\/setup-(node|python|java)@/);
        if (m && !(isObj(s["with"]) && s["with"]["cache"])) missing.add(`setup-${m[1]}`);
      }
    }
    if (missing.size && (cost.get(`${w.repo}:${w.path}`) ?? 0) > 0) {
      const name = a.byWorkflow.find((b) => b.key === `${w.repo}:${w.path}`)?.label ?? w.path;
      items.push({ repo: w.repo, workflow: name, path: w.path, detail: `${[...missing].join(", ")} without cache`, savings: 0, feeSavings: 0 });
    }
  }
  items.sort((x, y) => (cost.get(`${y.repo}:${y.path}`) ?? 0) - (cost.get(`${x.repo}:${x.path}`) ?? 0));
  return finding({
    id: "dependency-cache",
    title: "Cache dependencies in setup actions",
    summary: "These jobs install dependencies from scratch on every run. The setup actions can cache them with one line; the saving depends on the dependency tree.",
    confidence: "medium",
    items,
    estimate: false,
    fix: ["- uses: actions/setup-node@v5", "  with:", "    node-version: 24", "    cache: npm  # or pip, maven, gradle"].join("\n")
  });
}
var RULES = [cancelSuperseded, jobTimeouts, (d, a) => platformMove(d, a, "macos"), (d, a) => platformMove(d, a, "windows"), linuxArm, slimRunner, reruns, idleSchedules, dependencyCache];
var ORDER = { high: 0, medium: 1, low: 2 };
function runRules(data, a) {
  return RULES.map((r) => r(data, a)).filter((f) => f !== null).sort((x, y) => ORDER[x.severity] - ORDER[y.severity] || (y.savings ?? 0) + y.feeSavings - ((x.savings ?? 0) + x.feeSavings));
}
function totalSavings(findings) {
  const exclusive = ["linux-arm64", "ubuntu-slim"];
  const best = findings.filter((f) => exclusive.includes(f.id)).sort((x, y) => (y.savings ?? 0) - (x.savings ?? 0))[0];
  return findings.filter((f) => !exclusive.includes(f.id) || f === best).reduce((t, f) => ({ savings: t.savings + (f.savings ?? 0), feeSavings: t.feeSavings + f.feeSavings }), { savings: 0, feeSavings: 0 });
}

// src/report/model.ts
function buildReport(data, settings, version) {
  const analysis = analyze(data, settings);
  const findings = runRules(data, analysis);
  const title = data.scope === "repo" && data.repos.length === 1 ? data.repos[0].fullName : `${data.owner}`;
  const lastDay = new Date(Date.parse(data.until) - 864e5).toISOString();
  return {
    data,
    analysis,
    findings,
    savings: totalSavings(findings),
    title,
    period: { since: data.since, until: lastDay, days: data.days },
    meta: {
      ratesSource: RATES_SOURCE,
      ratesEffective: RATES_EFFECTIVE,
      ratesChecked: RATES_CHECKED,
      feeSource: FEE_SOURCE,
      version
    }
  };
}
var PLAN_NAMES = {
  free: "Free",
  pro: "Pro",
  team: "Team",
  enterprise: "Enterprise Cloud",
  none: "no plan allowance"
};

// src/settings.ts
var VERSION = "0.1.0";
var PLANS = ["free", "pro", "team", "enterprise", "none"];
var InputError = class extends Error {
};
function parseList(value) {
  return (value ?? "").split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
}
function parseNumber(name, value, opts = {}) {
  const v = (value ?? "").trim();
  if (!v) return null;
  const n = Number(v.replace(/^\$/, ""));
  if (!Number.isFinite(n)) throw new InputError(`${name} must be a number, got "${v}"`);
  if (opts.integer && !Number.isInteger(n)) throw new InputError(`${name} must be a whole number, got "${v}"`);
  if (opts.min !== void 0 && n < opts.min) throw new InputError(`${name} must be at least ${opts.min}, got ${n}`);
  if (opts.max !== void 0 && n > opts.max) throw new InputError(`${name} must be at most ${opts.max}, got ${n}`);
  return n;
}
function parseRunnerMap(value) {
  const map = {};
  for (const entry of parseList(value)) {
    const i = entry.lastIndexOf(":");
    if (i <= 0) throw new InputError(`runner-map entry "${entry}" must look like "label: sku"`);
    const label = entry.slice(0, i).trim();
    const sku2 = entry.slice(i + 1).trim();
    if (sku2 !== "self-hosted" && !SKUS[sku2]) {
      throw new InputError(`runner-map: unknown runner type "${sku2}". Use "self-hosted" or one of: ${Object.keys(SKUS).join(", ")}`);
    }
    map[label] = sku2;
  }
  return map;
}
function parsePlan(value) {
  const v = (value ?? "").trim().toLowerCase() || "none";
  const alias = { "enterprise-cloud": "enterprise", ghec: "enterprise", "": "none" };
  const plan = alias[v] ?? v;
  if (!PLANS.includes(plan)) throw new InputError(`plan must be one of ${PLANS.join(", ")}, got "${value}"`);
  return plan;
}
function buildSettings(raw) {
  return {
    feePerMinute: parseNumber("self-hosted-fee", raw.fee, { min: 0, max: 1 }) ?? PROPOSED_SELF_HOSTED_FEE,
    plan: parsePlan(raw.plan),
    includedMinutes: parseNumber("included-minutes", raw.includedMinutes, { min: 0, integer: true }),
    selfHostedMonthlyCost: parseNumber("self-hosted-monthly-cost", raw.selfHostedMonthlyCost, { min: 0 }),
    runnerMap: parseRunnerMap(raw.runnerMap),
    currency: "USD"
  };
}

// src/write.ts
var import_promises = require("node:fs/promises");
var import_node_path = require("node:path");

// src/report/exports.ts
var round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;
function renderJson(r) {
  const { analysis: a } = r;
  const m = a.monthly;
  const f = m.factor;
  const bucket = (b) => ({
    key: b.key,
    label: b.label,
    ...b.repo ? { repository: b.repo } : {},
    runs: b.runs,
    jobs: b.jobs,
    minutes: b.minutes,
    cost: round(b.cost),
    feeScenario: round(b.fee),
    monthly: { minutes: round(b.minutes * f, 1), cost: round(b.cost * f, 2), feeScenario: round(b.fee * f, 2) }
  });
  return JSON.stringify(
    {
      schema: 1,
      generator: `runner-cost-report ${r.meta.version}`,
      generatedAt: r.data.generatedAt,
      demo: r.data.demo ?? false,
      scope: { owner: r.data.owner, type: r.data.scope, repositories: r.data.repos.map((x) => x.fullName) },
      period: r.period,
      truncated: r.data.truncated,
      settings: a.settings,
      rates: { source: r.meta.ratesSource, effective: r.meta.ratesEffective, checked: r.meta.ratesChecked },
      totals: { ...a.totals, grossCost: round(a.totals.grossCost), fee: round(a.totals.fee), hostedEquivalent: round(a.totals.hostedEquivalent) },
      monthly: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === "number" ? round(v, 2) : v])),
      savings: { monthly: round(r.savings.savings, 2), monthlyUnderFee: round(r.savings.feeSavings, 2) },
      findings: r.findings.map((x) => ({
        ...x,
        savings: x.savings === null ? null : round(x.savings, 2),
        feeSavings: round(x.feeSavings, 2),
        items: x.items.map((i) => ({ ...i, savings: round(i.savings, 2), feeSavings: round(i.feeSavings, 2) }))
      })),
      byRunner: a.byRunner.map(bucket),
      byRepository: a.byRepo.map(bucket),
      byWorkflow: a.byWorkflow.map(bucket),
      bySelfHostedGroup: a.bySelfHostedGroup.map(bucket),
      queueSeconds: a.queue,
      daily: a.daily.map((d) => ({ ...d, cost: round(d.cost), fee: round(d.fee) }))
    },
    null,
    2
  );
}
function csvCell(v) {
  const s = v === null || v === void 0 ? "" : String(v);
  const formula = /^[=+@\t\r]/.test(s) || /^-/.test(s) && !/^-\d+(\.\d+)?$/.test(s);
  const safe = formula ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
var HEADER = [
  "repository",
  "visibility",
  "workflow",
  "workflow_path",
  "event",
  "branch",
  "run_id",
  "run_attempt",
  "job_id",
  "job_name",
  "conclusion",
  "started_at",
  "completed_at",
  "seconds",
  "billable_minutes",
  "runner_kind",
  "runner",
  "sku",
  "rate_per_minute",
  "cost_usd",
  "fee_scenario_usd",
  "hosted_equivalent_usd",
  "queue_seconds",
  "labels"
];
function renderCsv(r) {
  const lines = [HEADER.join(",")];
  for (const b of r.analysis.billed) {
    lines.push(
      [
        b.run.repo,
        b.private ? "private" : "public",
        b.run.workflowName,
        b.run.workflowPath,
        b.run.event,
        b.run.branch,
        b.run.id,
        b.job.runAttempt,
        b.job.id,
        b.job.name,
        b.job.conclusion,
        b.job.startedAt,
        b.job.completedAt,
        Math.round(b.seconds),
        b.minutes,
        b.runner.kind,
        b.runner.label,
        b.runner.sku,
        rate(b.runner.sku).perMinute,
        round(b.cost),
        round(b.fee),
        round(b.hostedEquivalent),
        b.queueSeconds === null ? "" : Math.round(b.queueSeconds),
        b.job.labels.join(" ")
      ].map(csvCell).join(",")
    );
  }
  return lines.join("\n") + "\n";
}
function renderBadge(r, label = "CI cost") {
  const value = `$${Math.round(r.analysis.monthly.grossCost).toLocaleString("en-US")}/mo`;
  const width = (s) => Math.round(s.length * 6.6 + 14);
  const lw = width(label);
  const vw = width(value);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${lw + vw}" height="20" role="img" aria-label="${esc(label)}: ${esc(value)}">
<title>${esc(label)}: ${esc(value)}</title>
<clipPath id="r"><rect width="${lw + vw}" height="20" rx="3"/></clipPath>
<g clip-path="url(#r)"><rect width="${lw}" height="20" fill="#3b4048"/><rect x="${lw}" width="${vw}" height="20" fill="#1f6fc5"/></g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
<text x="${lw / 2}" y="14">${esc(label)}</text><text x="${lw + vw / 2}" y="14">${esc(value)}</text></g>
</svg>
`;
}

// src/report/charts.ts
function niceStep(max, ticks = 4) {
  if (max <= 0) return 1;
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return step * mag;
}
var axisMoney = (n) => n >= 1e3 ? `$${(n / 1e3).toFixed(n % 1e3 ? 1 : 0)}K` : `$${n % 1 ? n.toFixed(2) : n}`;
function topRounded(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}
function stackedColumns(columns, series, opts = {}) {
  const W = 760;
  const H = opts.height ?? 240;
  const pad = { l: 52, r: 8, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const totals = columns.map((c) => c.values.reduce((s, v) => s + v, 0));
  const step = niceStep(Math.max(...totals, 0));
  const top = Math.max(step, Math.ceil(Math.max(...totals, 0) / step) * step);
  const slot = iw / Math.max(1, columns.length);
  const bw = Math.min(24, slot * 0.62);
  const y = (v) => pad.t + ih - v / top * ih;
  const every = opts.labelEvery ?? Math.ceil(columns.length / 6);
  const parts = [];
  parts.push(`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily cost by runner type" preserveAspectRatio="xMidYMid meet">`);
  parts.push("<defs>");
  for (const s of series.filter((x) => x.hatch)) {
    parts.push(
      `<pattern id="hatch-${s.key}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${s.color}" opacity="0.28"/><rect width="2.2" height="6" fill="${s.color}"/></pattern>`
    );
  }
  parts.push("</defs>");
  for (let v = 0; v <= top + 1e-9; v += step) {
    const yy = y(v).toFixed(1);
    parts.push(`<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/>`);
    parts.push(`<text class="tick" x="${pad.l - 8}" y="${yy}" dy="0.32em" text-anchor="end">${axisMoney(Number(v.toFixed(2)))}</text>`);
  }
  columns.forEach((c, i) => {
    const cx = pad.l + slot * i + slot / 2;
    const x = cx - bw / 2;
    let base = 0;
    const visible = c.values.map((v, k) => ({ v, k })).filter((s) => s.v > 0);
    visible.forEach(({ v, k }, idx) => {
      const s = series[k];
      const y0 = y(base);
      const y1 = y(base + v);
      const gap = idx > 0 ? 2 : 0;
      const h = Math.max(0, y0 - y1 - gap);
      const fill = s.hatch ? `url(#hatch-${s.key})` : s.color;
      if (h > 0) {
        parts.push(
          idx === visible.length - 1 ? `<path d="${topRounded(x, y1, bw, h, 4)}" fill="${fill}"/>` : `<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"/>`
        );
      }
      base += v;
    });
    const tipRows = series.map((s, k) => ({ s, v: c.values[k] ?? 0 })).filter((r) => r.v > 0).map((r) => `<span class="k" style="--c:${r.s.color}"></span>${escapeHtml(r.s.label)}<b>${usd(r.v)}</b>`).join("<br>");
    const tip = `<strong>${escapeHtml(c.tip)}</strong>${tipRows || "No paid usage"}`;
    parts.push(
      `<rect class="hit" x="${(pad.l + slot * i).toFixed(1)}" y="${pad.t}" width="${slot.toFixed(1)}" height="${ih}" data-tip="${escapeHtml(tip)}"/>`
    );
    if (i % every === 0) {
      parts.push(`<text class="tick" x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle">${escapeHtml(c.label)}</text>`);
    }
  });
  parts.push(`<line class="axis" x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}"/>`);
  parts.push("</svg>");
  return parts.join("");
}
function horizontalBars(rows) {
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return `<div class="hbars">${rows.map(
    (r) => `<div class="hbar" data-tip="${escapeHtml(r.tip)}"><span class="hbar-label">${escapeHtml(r.label)}</span><span class="hbar-track"><span class="hbar-fill" style="width:${Math.max(0.6, r.value / max * 100).toFixed(2)}%;background:${r.color}"></span></span><span class="hbar-value">${escapeHtml(r.valueLabel)}</span></div>`
  ).join("")}</div>`;
}
function inlineBar(share2, color = "var(--s-standard)") {
  return `<span class="ibar"><span style="width:${Math.max(0, Math.min(100, share2 * 100)).toFixed(1)}%;background:${color}"></span></span>`;
}

// node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2
var source_serif_4_latin_wght_normal_default = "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";

// node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2
var ibm_plex_sans_latin_wght_normal_default = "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";

// node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2
var ibm_plex_mono_latin_400_normal_default = "d09GMgABAAAAADl0ABEAAAAAoSAAADkQAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGkwbhlIchlYGYACEWAhACYJzERAKgookgetwC4QyAAE2AiQDiGAEIAWDOgeJaQyDNBuPjiXK7ZMCdAeAD68sLSjYNundjkTR3nNoNDKCjQOAInu97P+/JVdjCJwDXssGi7RT4d0UwZnUNdUwngYdnIhTjm3xpqZBorepuK3epk0zfJa4FPNnVGS4lHCoehdRll7Qn31wcTmIpZXxTzgcttddaS+/XhLlMX94Qqag4o209rojNPZJLpfgeZvavL8yHtMqgCg7SFKAHQCujzvAkiql0xE0bYCrQ/L+PJ7+n5t0GaAMctdBzig8UXmwi48BmtN/2iRYMI0TURKifhdRIhchSAhBtIJJ9ZfKK9Xt14RuVAUY20p9UhGZeW1av9T17kr2/z9vpbkqqVOlBKq4Ipbh7COfM+NMPOmB7FYqmhBU4RJbxitd/dsD0oxmNCNYrWAk3mXt3fLx3gfA6NsOEuCIIzt65SDyy174HRKGnyo3hc7sIPIjnv5i+/4Bn9nR6elBSTNNYUVxoE1gTRSIvQYEyBJ4pUv3Uu7Od0aEA88rJAOpTJcUndOaQW8ixADPLlR4ySq0QQpjlgGyMASuRk75f+sv5fn/7vlt+BBO1loBBgcs4WQE5glGlEFwll/BGX5/qXYIcWtbWhJDo0Jbq2ft+yA90P9aOnv/Hp+SvlR9jlKF+zdrTspNcqmbZGfiKF3VZktXwWg04zMIiVCRKKzl53Waq75dHcNWoP1uWApIW28vPH0psawvGVi2dXbCjg9kCINTYnIIz3VKhCPBMAFPU9eReOqwzvX/W+oX7ftKrZ7Z3JK9wn1qUwJQznQmUxPYfnpW/VapVP4+PZO1KWlzcKlaPrIke2KiG9EClNjCxQvYEraYDBzi6cdaXlwSyU5KxGrC/9w9LNp0onfzTmnUQkgM/ULOTAf6r101d7eyGYRW3t8EjajxZb90LyB43KGNTGlUZP2a/4nT2qfgQmg8NTRVZPqVZZQMIbzjtNdbxvS/z+3l81a3xUFLBGQlDGl/IIC7AUiEIOusCBvIkFPIpELmFLJcITsUcvK/ogDUBnj4kQmHgHYsyfBK5/zljC89h/Ygb5Ej+8hgAIp3MWwp0QrIcv6BzEuxSAR/icXfEBhAEIDiYWRA8RER1omBf7z0s3deeOQO2h0XnXbUfu/c6XV/ZKfN1lpuzkRiQEMTPR5ttmlAjL07qpS8luZ5BMXP0rj6aYLjVbsU6gckrEzGNXa4wBZDvIiZXUrbrwAGJ6x5VVCKPrsQ7DnDNWrKA4wItANKuKUEAk6AoBIlcyDHhlhlrWmDwgzmsIDl11oRBSZZ4TGrCBTTQkG+xwNQE0C0IAeIzvFasOFU5wvFDYvGqgybF5vHeHexkQzs2oXteVlus58KDRIHmH0sT4bpW/uJlcXZnVC8AF7+0wkdydhiiFt8ggW+hylcrPAMXsUBRxiscUKtNspxMyyB8AO9kBQXIUGQNKNhKRM29ILmECAhmB9Q2BvT1Ej7tfYrpouik/MRICzsOMLAT+itgAxBkMiWLXsPSHyZw3Xf/r2iq36eijUIncPj6N5D/NkCEhxaDDE4byAifTW+lcybPTGowXvHSCFMmktapEdGZJK6JEQ4LMQQR863kyMyVnFvnDALg9hyAx0o8E0E2gwtRzh9UjBiCD/AZHB1ENURgyYlUoR8DySfQZx5mkIUJ6v9SJwYogYi2DKlS40cMd/kpQ8E8pYRxyCaoilEVclYek/WviYOPE0h6u6QMGdMnzZ1yuShxAvnj8WRJUOafkopbr5mr/2iuPhUFemdculNcaRXmZCXDrGXpSmaoimaoimaoilEBRCCHdp24MiJCwLImniiCBypdS0FBNAEYTRqXxgGFTbARTsp7WJkFaeXoCocyPgQw5GCCAchTVrqEBhsh8JSmgiBgp3FcTLEigUHLChibiJBjoCoIwL3mz6MFfhAej4FgXnsX0Ws5xxRawKWlmNhAlj2I7AdGACAOeuCfMpJ0GOmU/7/PSgFGmyMQa8BUgn/BsjhQAIy4GE4BDyMkZ4FOjHxIYB7mHHAFC9NnSb/T9mGN02kc+leepBNIZQ4ZJRHjWmqpmumzb65aZ4l7C0T25+XV/fI6IaP30W4B8mcI3cJKPWWhxee9JGKJWLwjPClBk3aFBu6a65fMeJIBNAMivug2AYoqkH3jG5Rd9dtwP//x8T8f+PqcMDV01XiVc1V9FXClTtX5l2JXqm6XHvZBQHMANYDO4BDakCMAkAMsc4fYlBwjf9zi4fFCVKhSxamQImSlKvmj8UHxU+ARg2aJHCXLF2KSt64pkiVLU1VssVq16lNtxy52JoUidbKQ4G/Zqh1xVUcX8jT7P+Yz4rFeOOlt+Jttclm222xzQ477bfHXvscdsBBh+x2xAlHHXPKcXVOuuCsc8676IxV+vXoNajPgCHDJowaM27WlGkzRsxbZsGiFZbUW269NdZaZ4PVTPVR37mrFFmkaPK6RZZabIllHjNJxWirzXDMIR2er485llqJuwupu2OO5titORZpjoOaU4mbPnF3usk0GLQ1tC2uXox4udaIYgFQeeZjbciG9YMbYlCed+ys1GPj4IY0qCEGlAc3ZIPyznrWu3NptWctfz73c7Y+n+/Md2zaWi/1dpjTFrqerw3N65ZVd/aFl1fL9Wm1p15LdNVqEwY3lFRoS1AIZM93SWt3MVb9PxtNg+YhwazP4uqSav3Cs0/Vp1VqT5XLeUf9K9cH9ZVcrtUKjM2FZEQ5u/Px4qIWc/MAK7Yq4Jc5fprNVHv+ec7fs1y/4LJz33M4ObSGrwZrGuhp1gZlkVnvjkZcWOzPX4DwVA/e4E21p9Z4lcENbYPmLat2VBKoHq3BAsEJvqbiHQ8Qj0MaRvTnoTtS6R+gvwD/C554A7wgO/TiiSdM4d2Rw6S1KLiJhCdRYk0IRY7MJZoxtHg0Z9lMbYWvl+0KgAaKzS+TaVhUmTC7MJfKGe4q8kx0QInOnzccYeSv4GFjY0XFZslGlK3AzrxISxYhQURn3nFV9NV1g6HhT1Wf287w29FZV0itxWQxDnqgJvfxoukPh01Ow6YYNYQrlm037tpBO5q2hJl2xapumuGwLaIpqHabG0kXlXZA6cC13GnqkNZQP2O2rlAZliSc392JNldbanoThlGc224V50ErXR251HNdbib8A0t/93OutV3onC/O5oxFF9q5m2ohC8fRTj8KQp/eK22UCoQSuSx6V2uZ9ZK2qXaM1rFe8XieUWpmURhRuJIeSibA6Ap3vmSeTaTmNjbWdzxwnqEXrJck3BP0LKwi2L27o8BhQvMw3Vti3BWAunUDaK2EN2GJkIZqWGZv7G6GB/gvUQKZg2eh7yBkQQ68ILm0PY9wfWdD9+IzAeGLIkeXRa4nzvaX/fmDGyo8ZmS5xVJZaV1dAcyHgMy7RWtyvB1mFA5vlQcs5ZMJxJTymlNd8rndRDZtTBQUdpNCT/yFEDOecL8M+nufaMahMzXZC8okgfMeIN4DTBSU1kCZycwIFK54xjVzb8twDugyB4bWK09mqhT+LbnW3Ai2AG86kdiwjTqGOBeOlcTLMnJDLBxg9gSBeQy2UyG51qXQdqcRmAVVaNpyuRi1FaEGjeGKwSzK2tE13QpowxXKmjvAihecsT0k9wZYZIiv6uVnVLY5BVk0MD0dIDOT21OjKYbz9CqPsnsZrxv+qQ1/kR7fnABmKRdYMvODyljqLbzGZW17HQODojpOGeMWkicTSRKDRYymNJTSUo1QIMdGUn9Wm6o0ReeMVn1ZM9cRfEGKSUvCjWFLxy3Z27KYyvgk5jI1gzsOLuzs53c0rTkAKgOMCEiVKcrzhxNnHjB2d00Aqnxzb8lV+Hr374k4EbLRkcSWDFm6JVFlQ9e1K3OfPJBs22BRaIxCLMpWm3D7MBO8uY3+JW6eMJn16baN2JR2Nw7GWANUDhghUXjDyAukJLCmAPIU0T5xLHEdWooVno0KnD6iXx3nR4pn4Oxa1gb4K87/vvJb+cPDiQYSBri7g0tNAndXb86xkzbjJzK9/EJcNYon+/Bih82FRXLR6lfGoRgRYvCApqrjKzcUlmtfLcTC3pH2+cl0u/hwSGWJPZJMpGwgDtqFgmXRUny51a95amC4bR0H0gmrlVi1ObPNM9MdVbRgYDj7ttZlRMngcAMQXn4UOH5O4s6mz+2K2U7A3HRg7V/7wdT8YAXq1/946FLpR+xccFSYlrBsuOmYQHOr0ZpcnkK11enDNk7uV0Hyp0L+VLp/r31e9kv5ae55B5FHrSGYgbGaV3cpf7S52jvMIrp5R6zGCX8M5k/Cp6/Z4utw+OESEd/MGctpogjJl1x7S10UO4vo+c6CMw+ArW53/oWFYPFGt6QnAS6H5jAnYUtxO3VvqKwdKprDoMDAuNzaxBaWbX32lBmTU5GkocsU1UG9vL7GlqyA5gElIle+k8FbYQb70hK1XFeueIPkaLSoVrClqeOmLFvH35SSsWID58hKGdJP1efcUDCh3IlGXV/zExnR761NmvQVIVfDe+cq/mdKxUtGuxnXPPsSBwpFrfHRPqcFfzruillsqSt0hBMBkjNo56ZfsWgJC0LtgmFZBBskKjow5zgXbIvctj4Y0q30D2cwQQhD1J1tOkB5dIGBFtSrQUJt6mGhXtPO9JXDJrQvyAvu+u8byhfBA7jfcJk1TLK0kN++st4MHTAZg5NzdLr6S2eMidzeSt8W/TIM2UEaNKHUErnyqnR9URYaRz9id91Zh/5+REru/5wCZD0o2PvZ2tFL7rDlT85SFo5aZa7z93y0/g9nh8uelOyd3jd7ABfvmdqbGza071xZwCJ4t+qtiLMm6BegqwFJFXT+Orwo0CgiJKqma7HGWs6FxxGbD/FBD1nJyPi/PIrGlsNbZIXmKd3tg0wDLY43hnlzyOEAhuNIGIFESwC8VgqcwaWYUItXXLB3hZ4gQ4jBmlNGj0oosKompr6GAdmf3Mi6qF8crrK+eHSXwS4Ley8lJ1C8BDYBraQ8q1BSCSaUJVyU/VLI/j6rjNCKE0IvaArM92o0rDtAxOKW9PCdX/JoZaFNz6RvPntveA6OIrB2Wu2/mllrrkbJWqGquai6FOusMtb6H/wZvh2Eqt806aRqNueKfteWAgkiFEX4swA1sGGran/J79Ur61/SSrFnDxfqjr+Ax6RMbntDq85rP0Ox0Cc7vCwCEr5twchyjXGydjxfv34nFRLHsDF/qIWb+NUmCzogk5sGxoZHen/y3JkAVzbE5k07sFD19zPn2AHP16tCqW56fK1SQP6BtFtOOOmw4NfPTT2RdPVAEChJgRPEfH6nSfIGajCi5TbS3POswylweCDjkEpk5+Zci33aPqYpGYOjLCc050ZSCrSy6C1AYMe7u4xcIJ2vtJ8B+1rJmevoGw6ZXf8UsqxXEgKU9XgNZ/uyuo9/6+GOqyKD36qGSKGpur/6hX43FQX3bcqMofmD1Q3XOVAHTwj/uSdjR+t8jnHM3br2BzdDw9/8sFCIwMgiWIbmyUZr8qCx2ICd4qREseTsHzs5XSxXMqMSqrojcoxXiVUH+/upT3LSLQLdA3EQVteyU9fAohGrm4Tw2MHuXYWM5t5l5V9EW7u4s6Ys8I90OhSVcKn7n1u0pMrylDTGNzhVSZ3ESYweT5bEojpiLzHmT+oQBWks2q1WdiXUGM4eBmmqkdFyKgn6JjxORBK3t6F5FDst6xz8Idjyg401hBEgJLOvThf3zQbvhYpUgdVAWXlPMtNLwZ3l0oQndaPMsD+v9FSORLe/GeojCI0HLuNyM7OpC3eT+yBjzjLwEibCVDuzBZz5poVghrsr5WEycnYFH77Pek0dm7Altl88Owokc7U/72Q/0DxlrHjKPKirG7yCQjma7JYKlDoOSjepQS7nHHNQ9y+GRmrfvnwdemten5MHfGYdf3NVXr4JHao+ta/skKpdGg5UHVxvtxx+dVBqibuuZYfMsRNb0NmKrNccpXJFtqPcFuWW535kc6Oj4TBdQZ+yy8jr37V1+6kyhaxjem/rlyUzxZJJGHuV+KVEkSGS5GuK+utoEKMwc26PQp1eHVMzt2OWfen+icMUmVRbf2925xaI33QFRjjng3S6PJAYMxUK794gHXnhe+3+NkNRWzc5Jknsvj4t7JE+DaC+VaWvaW/pvs995XliEZLyku4rtr63Vf5L0WwAkWTla9xhr8Vc7+iYJpC9VQh1dH5gdTbmV1ppY6kHYzaSxXhOUJ/lm2bW0ajZ9EVLdnrhvHBLuHFozhyGDfarC4dccNd8OfpfuRE1jjLK/0Ub7ZAxGE5jbsVzl5DouC4PbWJ8x+fOXBVS6qcqDLioSoWPKow+isRWroN+u61lcUm1JQxikMgo6SQLgSLZYLQSAPKwcYSuF08gIVIapKiNBVUqNTGqMvopIiFEUejxpRLqrDxiyeIPyUJbkWwk2qh33y3oWlxPjKMjiSazockD7O8fBUcbhWKdYh94eeNlZtIn/fFWrtw51zpvoFmnZn7cmxSaiaKbeuAvhW4JDa1zWvLZ8qMJuBPEsLGddAKrY9AwOrU1n50889ChtRXXk3MfUVqrS6xWPT5LfUTII7o0TqODOeFRLuRgOYNKZefk7joX0dstb21lvCO4I7UVNpfKpAKVefclvvxaV5OtgzSRk5YzQUJScN54/ziYeHI/OBqtmf8XCAO9/vwe804GSR3rIQ/UP3ddh5dAezZV3fzsZ1n0AjLo+sgVLQaOlh0F4VuPgqMmMdyqhH88xmJPALBrKo6GGfDUWkv028mEbmafO4FEWHR6RqrgLihv3TSxkGI/RWnEV6lV+KjALor5JaMqNb6qiAgE3MWQFQpGwD3WCpgLaszjxLiuT20ntbY/6suVnPqksQNr+teA38xD/BMEDWZXxAAV6x5fAA+08pDudvFQhTHAUCvtTE7W91veZriQwz+pSUzat522DLaxlmXkLvmwSkFUaRn03Ij4qSOPPEzU0eltMijEOqF1LzgHBaIWOo7/AP7Qz4dZ/YFXI91CqFoX3NXw5yjMbbld/C28Zd5xR2EgFmaSf5wQ+DgIPmF74A1OWL37QLz3QH2v6lPE+L+VjmaVD67w2ZvLJv6ZjK30d8vdcKnb2911DeZ6177AdWM91g52y4Yu/+nx37afhqNY0Oewt+rBdY06AHqfys+9wozAzbHpD3RCZULEdbE6MPZTqCbi0ShN/8H22ewWJtpCAXF05G9muU4gZoh0Qvnmf5frRJ9wadxPRSu+btEj5/SPHTjACc3hGvLROV+YCIPdKZMEr2ugobWhStBLmEzpHjQRvsxGG/KBirHTcwYO7NuHOHNOf2KGoLbG5kY8eaEmui00vt8S+sFpcb4MWQKh8VFL9Q9Gi1Hl+KgMMb/DziO3Tjux92jP2GyeKZ+Vs8dEGKxPuYqHnAMNzaJUf/F2Fmhz68yrgaclzs4jyjQVNA4J04TVLHMgYL9wP3Dwgbc9HkMUYk0RG4rtqvOkWovTQPjnW7Aytdaw7x+LJskX7XgCjUPNsNK2i29qXlL+Xl0V7R6HZtosonPlD+NX1Y5F4x9WOMabewWxVbv1446Z221xdvt41092NxEWUlvKVZSiF/h96EGBnWh5gMnn15j1pjEzV5SmQaJWYZqvdAVzvDyfsFWUBhUFQuP/RWoawmHuPbKbPnOnaAdPyNsh2un7frijHV1aitEu5oVyZzmT3ek2RcYbkgNrPtnojeyHBp37AjXeuEPsil2M6SPGxP+3OGYGA1nRBdZMzgvxNPZig0aw1oR0JNFB0ipMQeVApAlqlRC3n3UX6Uw2hbJoiSXJmkQ3kLZhiZFZLVHfjJnQzO8sVItqeGxYgChe28LjtaxFFAuGoeXOlDaOw081mfxUjiOlzbnc+MelsZKqMmscwhpXVea/NAaGxGM2zPKUa/GleytK98anXMMst4jHeqCt8dDWLk3Ys6R0DbxiTWBJ2fPoLV/YNehfCvct9Q6W3Ya6pmb8OlIZPQZthvs3R49V/DqSEaK/tS2h9Fpu2f5H2eStiUkHbekz0n22g8wBAxRQWcYL0p6snKw9JPsPXthnuSCIOzAMH907f+aopTT/mv/bq2xdpThJowN1WlCLsKI3M8vtaIHQha3BWArpOYblS9mndvV5k1dazFpBnNQokUlBbuCXM8EifSaL7cjZSNAxiQYT+jj8bGj9UhqbaH0RxIo5xszI4te/3Lhajy2wOgFNvNoOOLzmSO/ioJX9de+P9Yb6xWUXk/fAwy9nSDMT41a9lXLsmC68UyDAQw8CBdJCMFPX8/qXG5PBfwlmu8MQb3A4LPxIvTEhb3Z/oBApCZCVICGqdnIWmWeU+Hc3Lwo6AIhd+aNuiVuq49iwXbhinqAA+tJfIDKanQ5TvMkZzJM7pG5f2kz+PNvn16zI6SYWUlWKO4uzsMwO76/xrVpI6eqoaGxkk0s5Jd8a/6vDa2bhLDdDOKXR6tUpc5Qenc3mYTC0bvGBRpk4RWyW6fVmAC5pTu6Yk7PIMiOYo5HrXS3YsXU4J19AgB78pOR+P37YnbOf9DtIjhELzzfQUSduxHiOkG1s6sUkXS6loGrT2SpdwSUpjW1kxacNxHxAK5lmLkHUwqL4IcBGK+laO9izPOyvRVz3qTlGlo5UtO/qA4qZlSo2aY6fnd5nr+Wra1Hr6ttxGxXhIF2hhCgiXV5I2G6SIdbdK1SZaqdPN9WpcpBtb+yIPJ8x4iqxL1ozV55azbRamco+5zh5hLqOOkJm7gRUwM7B9QiICOUqEq1PrLlIa9CarNj5Cm00YwoqAzWFYUeSG2GkiRzsnhlj927mkq2OWTi3NQvIRlzKtmfjRM8BYdZcXOZzUcL553ZJLu5zra5Fqzdad/a5GTZZJKiz3x37Ao0gmEN+wZKmLvPR357ogzf7TP3N99MMMCe5dpQLa2AVFRjdII5SU7zJB4vowRSpXiJXmnTXrOgV8iZrPgaUORzKn29RmuMmtU/SY5ag+0uxhTAobbOVbXEftPvltQWdWr82wAaH3IPuzbbyc7izZy+JsYPyze6tDjDBre4ttjJ0+GTxvDz19djrakbnG+/pQFEvZm4madAj75KWwL5MoxqIoFPtBA1EatqXsCXS/3aiNaTNzIPqTx2MvpeIRwTmMBVOHWYSHiFe9jEcn6pNeW9k13rnf+vo3UhIyeLs0/PM7Mw+xkr8O2bewjLviUxU3p1RvSc4A0t6p6xORJ7k8rmT5P7euvExD8BGZL+HsfjF84zzsuNX1BnrDKjwJZHy9VTyZxZLNpsTzGd/03aLKvuPQW1m/+bJsbgEXJkFQtSRAXp4Z8z7rNVXnsBiX4hJbrze5FdFroL7RA+Px/z9mGDR98Xm1FCqWchK1zSzXT5Oj8PO6RUYiIYHmOwOjVm8rwV+ilpPKhEoBQE2ODQrWLkDJRGLq9LtcYfN3C9g9hE0hradIWOuYuBUd3BTtewWVglVj8aj9TQa8/iopyYjUzFAfCreUBA7lVeMy8IV86Zix78IMfQxH+ZnFM3OtrGpBqwSlReXhyJLfqrZ/p2f84Tj/25Ork67AKZdoM7lzo7xwJ0bnBvgMZ7ZvXurCz7Kg39YUyRewBY7eWYLxukg/fjhyuZFmR9htGadajdVeuA95oncRJ6KfhjHWM8qs3vDPggK22xQGPJBYauQfYulYN1i2137WNPJd3/aTCZv/uku2YvUcFrY7BbODxXwfZ9EZa27y9pvWty365wuS3dOc8d6xzMbr/tIbHH/nvTVt/9PvyJnwXz9csptS++YhW9iKBPVpm9xEz44Zjy62hdKFLfyDNU6ubIjE9uSar+YVmqIKqiyg0fSIcRQrJcuZjeaIAtCdfUCeOGqfdYCTZUCPgBzEWvO99bzdpgz13yqANa77dtjxuojUkTc50/39qn7JM5/KwOqtrz5/vkQhwHFu/a99VZdiHeZvmyoygXFNIfMZn2/W2gnlzUGNBViCpsAO8HsM47JheCXiFxWp3A12HHKMlDe0FBu+VP7vq8WCiECvVir1S8Ordh1zcyZmflMTaoemjGjZqgsqUFdp4W7tZrfTsmrV+zYhxgs9ukAeN1uk0LiCS0JSTyKtuPfCQb8wm6eEszF5YmuF4Zvyr4xvCA4lDITnqZ0LzTgj4N/WAZtDSvIQFEyDR0xOLdlAUwO3nHejxO76tVTfxy1Fsr0dp2DkaE78JnhOCkT/6z74h3EHFc0J9EDb9HzJpXFPBARlRrIq3BEX3NlRWytuhaEV0s9Pw6DrKxXN+gG0nY8KdjcUBNXq+7t5i3UJ/947C/5gPi8AfnX14BuxAqOjY8ZhiY7yk90wFe+1FiGDMIT9lTnUqTMYrM6Q86ARgTsoFL3XNO2feCYgmPfRsDkWiLNWdzZIZ6ab+KWFGX+XJ/qWt+5N0rBCywKA+yeXpycx+0/mg0JJec5qYx/ucMcHmgmniSa+8N3UZl6qX4vVZXqrVNWEClZ2AghG/+8J4fx/b7gkis5mcvSUt57/0gyUJpcPTT9nP850fr5ab/yZ7mjsBw1Q7e0b3GTNEBSAvgKhQJfIQUcpCJVsaSLN6QPr6kylJVqEkxsaFaiWVOu7T4BuG1Oo9NtA1xfuAG4KF6hyaT5Kma35ofEF6fRhab8c2r7pA97jqqD9fLvv86O/+R7nE6zcll0y4EieqHR3+gPBrpbpO810cwBCwv5oTQTy/hMHaseRoO89PepxowqtSojSjW+Ty/UcnAwL8Bg2qydHeK3+WZukJPxifmxa33tUgFiX+203N1riw17NgSK9z6pjW0Ph4XkYkBUiVbqQX3IrzHlA2XS2jTwwPOUk0M3V+p/zuySXFi7flyhi2NOw87fNho2/rXT8BY3UDt9cMZSff/Z3Pn3BSJRj7oyp7nObRLQmFJ3bNtZYYXWmmKX1sWcOAdc3cSJ61T9dEg7FDedhSydzik+oqjZlDfbfdzuDM1eTZm1c6+IGOp+s5ViIp3n2NcHL31S/NRbCub0Hdi3j51zUstS5A3IzfT5OppHCHF9daFxaOXuSE1jWRkPPbJ7w4vdomGukDss2h2NnP/SpVralfcFDbwof2FC8PlVCZdwtiPwWO/GeQfM/JaEBvH/BrSgpopfesycJptbfz4FHYtKIZAKurzu4vhHOLVOyS0UardUWi8G8guo9lx4PhOH7bqxLf40X2bmscl3X8Oy0XSeXa6X3GY8vdlHok7HxkocbME0VrVBHfJ6oDfICI+3LMijPGWpWE8p/dnJFekfJyYkfpz+Sz1vYmPF18HCviYJiPXyfy09vGNGSagIkbkbhfpxnWHbKZFsEZ1ZbLfLj/JfB8jVwvV/PznOJmATc+NyxQUkPonwTXpc1m1U0aKV+eFC8X/0gsEz8JcnSGxQ1G3cPawYuu55XMQt0qpm7IbN3NXEqOb33Js8m4zFF6BhKBUm91C3KWniimBrfDvigz8JnJt8AaDzFlYrAZOSPF04Vh54RQtsCLqGl5PYI1wBqDuAVaORaDX22x0WaFgwVytpfyUeyNNqWNVqrZhJ7HoDHxVhqVdlsqtUrGgU/qaLyLwqqzqP/TY7LvtbLGbHrMGjchNyUfiza7vV+L3DfjgNoyL1fU79ILMjL8xC6HZDwhO8lS1b9RAroVnliFUHMRy1GalYiD3ldv8T+9frX33+lQRE5U/gT4hKwkqf/9dLl4rKTgW8lfYoyv2mPzE5fdOPcdevkN7kzt1yMg9cyl5qwK/LSslah7djN3Dx2HyzBNplJpLGv+lhKyYhlf8zbdml9pnfL6F6liZv68/58P28Nc8rMwP9IyoH9SPa/hg4Mv+IV6EnWkh/UVWxE3VqyaXd18kyKvmprp3bWxd6/2mhvsvNWd08cEtW1xnZW5AZycjzscc0FNxJ94sd4fzMuGjdPTw53LH+1v7lGn9algfm0bdMHR4/bq43xXDHtz7pjyytTQnwf/cij6waHCz7+chgk8lY3x0jigBGNHECVTGnn7JvQ0NcdTplWEXPe9PPOhYLLJD68AFaXszxYrKeYf/BwL8pSQQe28HvX4ngF0IQ0g7/kYNwo6Ad+e2pSJ3n+opqP9Jg1Hm1GTIibam6ROkhgXRwflpKnmRLrvwHf0BEOEnyJBtcTEY4ueRJNrgN8Wz8rE/iFUieZEsu/kAuwumWPMkGt6WECsD2VaLhSi2lVNIjsdoMuwSQHa4FqaWEgnbEBamlhIIBBAylK7WUUkHAXLpSSwnlrHu3+qLbBGjK+KzFQ1MjfqS/Hqb5sf5GmOYn+uv6G/qbYZqf6m+Faf0zfq6/ob+lvxOm6UXBGfnTfZP/Mps5xK3Mf+H+/XoMAwn+O33FVCzv9avguf7qrRjeSiz6fYS86JvoTMlwuW0xD0u35nLsSS+E0xuvKJEyTc7gth7+7EdOoOYBSu0uBVJnGjee/jgrs1l9magZMp3+fedGUDqjqjs8KLuIdPrX3cBxHkg9kE7/uhvwqN34L91R1cxR3czJ0s+52zMlXuJgvI6dPGK4G0HHNpWOhDyuqoM0ITsGHnlvFviKmkcuyNO4+FprLmb8yP2AUaQrgR+5H8CGUib/hH1fJkKJ8YjB3V4eFErxscOP3A/YniRIs1BqKoNo/7InezQnxrsnoypw4r27eJTKR1F6UJSkahvGnaIjDRgck0VTajQ9bhQ3kkXZhHz8Knkr55xe/gbFOe/DD+gCfOFX4LkfwPrTAPT3D2gAmRoFoS025+1X/3/phY0tFpmiPM8ZWSHWYzRBC/4dW9bhNylMrupMRatFQXUWv/wHmjnyQoRlBKDmQujAyBhBRkj1K3KWnRUiPUKT3/JnzrIiJRAEpSuQQlDGQgoUkdQzSaiHVGT1WyT7JXktD5ZKM7lNpFC7pcNUSby2YPQN4QMNHqQg/SBoldGb0SUzZoJBT6ArvRUqiMWq8YQlyUKoqgrUuKpAkjO/TCZJFeT9uJr5ULxC5ckqoj3KUDSOslMA6kmpnCvyWsAllmwrkPOgmRXEe/wSjGdB/AslpKw/o3ZNa2Dyq9bYpqq6R2SP9YnMf66Hnqj4MpavY8E7nRB9dHL6Lyp+4eRjJ/hEyRdO0LZLsovjmTKiVy8gw+uCPGOadW3i/ZyS/oTclut5hy6wQPIj/8CZpzP1pKW66rVFCjcJlX9OuAyA3S8x9r0+aaGlH/hBdHCmFyJ1aEfGwHldulp5Evcq+KBWToeQeRaU5s3xoo0dADn9DilSLJfcok7swK/wzwUiyHnCrq5GizDRSGX/aWFiupbzvbZhxhFE7NAwKvoLGrQGnplsRWQMq50QVkh5qZIPCYliLPRgfWhwjV06gYJQZMNcuIAslGkKgM6I9WNx35NFyBvHAYL7CGDI7/l8kvuUGU712zASbuQ78QxSN+JZm9nSZTCI31XkTTa1VokdsD8cOTjORmYTow0zs2y09MI3AhIEHSMbuY+VUfcY8/3KSP9gvcjQqMcXjOxN7Hlhw+JewkRmiWzF7wXaHoOKhstDRna/TWkrha28AsAjeEHipl63IK2K+H64tWA/rvgCAoLY2sc5GroT03px/ee4MYFd1jC+8qzHtdCA8DWx4PFI9NPJgoElPcG5/Qyx6B+ArJgy84L7IzPMFUFiBxz+/AsuHtnEoe8D7212cl5kzpHHk30gmsqPcBo3wF/FqtwOimCeOD5nb5xbKH/B0q3l1VnrLHlWmJpdqApdo3Y+nIegHyig4AnLN/V0Akg/JspMmUlgtoDalPRAcUOTX18wZafSpcNnzEDEwDZ0RBSFCZ8MwNPQObKds3WaCAIEygrZouCO2AjnHZ4PsiDlxz/dWOoN1bCY26BFawHXJerZTtgiV9uc+hDARHOiMRUzvmeXikh2VRF34vbPhq0ow/C7UfIAgs4HtvojP0N8bqPt8fjtkDGLFBPG3eqp04slxu/uWjCfd/MwdJEQThLBZiCQs5cTZ95mlQ2F/krCxkxFmCMiaSIQRpdgZozZQjzFc8pDs4+pyZBpZ2U44treMVIfhpWKE821CKoDI4/Rtv0UqezWpHYNxXDBFwOTHypHgEWTDfxyIOV7UyOBgRdGvKwgq2XdTstLMcsSdVLzVKbyop8I3EtlmSbcjwltguxLJzA0S2LKAWtHQgGn8XFm5YziDWIJvxtDjLJ0WisB9K+rppEYO8DIjePg6+Yc2yVMOLBaCwOPDxg5ZZTF/V+Yn1xwH9eiHpjYJswlWyqE83FCs/tJQi6etZyDz5UdwBYC41gBOGzlOzpl3K7jekcMLKInzGvqQQQ/dzAhFRkVAr7Ksm7C+8YEKwB78UoLhfAW3vJEDVFdCJfK3ANXzrqaU1wMCkw8xfaVawH1xpceo3R6qQZ/+zK2ZQcf4vvnKRcHT8jkCkEw0kSjDTS3iSRQ8fVuUBGbDZaJw6IkIDHRu964Jb/fp0lnQls/T4LEFSYl3XEVdV0Z8VdUQG1Ef+CLob5Q3ZgsyLsFX4m5EvJ2XBbTUOp4bmFJM8yiYaqeLbC/mzo+bq27bHp5MuRSjeytnF0bTINRUk8AgKoQmKrkQDJpVHAOsahExKQVLigAzGFUjLl74zatshV5e3sSR7APBN2e2I8mZOuJf5tQK7cimfnKpIxpHAGKstD1xmOcy2IYD93KWLeSeBcouKhS77sTzzJo16vhuijY2I3SoX1gbQXXY6FrhDY/nJ7kaaAWxk5uestj6SwCEm6lWPXZUe9MHd0dY4G19CQdJJ2e66kEgOqpzDkaQ+lJT92R1O7mKEoJ+XWUEb47sGNt7l7b3SFXPsOBuhu8AKCsH9FvIfLfm30dm3d5EzTMYNto2LfOjF6jMquJoHRvrK7iXbygONh9+iqGzd7cCC1sU9ZojRvNM8VL1dELBG04HGym+pCF4RU5UbALUrazC0gSsNfh8tz/xWzONYLdm1cDvYtnIlYNTy0PrRVbDnVrRuPxeEJVwn05wD354L46WPcGefzFqamkkq8bBmKUdswXhdDVPJGOFeptKJMleQSBspcsHGgRoKLPoCJe18KX6FVgD+NUD8GcfcWHrtw5uXYktG5ckdkag0nqwziHJ/Ok10sTHrhFh1t1o0M3OoTwTrKm4Fic84QSxo0OASlYB0cMABLxVhG7iZM45p0zwHpXJhl9hEZ840Rrp13qpSVq42Sj9RZTaV1ZtK0yTd24W5AGaNk1rFtmgnEwKEnPGV09D2D2/CLmODaRTqyFLWfOaW59wkI81Sz0KscVCOl5WIF4kyLAeldlalGEFqzvprWuNOifPNTG2pP+pQtfuPCSkl2Ax0Wv52KIoYHchr/fGULzZwCeY8SnVjwv26UnKJT7UXT2S4NazjbTqksscf9YOih7z+vskCR7yj1lcK98wpMTuWO37pLy8HxW7D2WMo5a80n/S9HwUO+XjD/hi6fR3ZC8WrswIsWbrY1+/L+PvAL41m/hkyIZPyEOI5APPCkrOTmAcKtpv4hVtDrpeyc97tWF3rl3MesXDqB63vQDhxVWG1AsWhGpyVKWJXjMCWIKAAfUfqsgiO1gVq8QEhS1z97Ehn4iSh5qQJl88dH2qanOn07XnTd5XmvKSDNZjWRWGjCeccuok1hTyASB6rZIBXmVOzc0hFtdBPrgYwAYiAgQz/gFF9nIQ47dRrszIpEK/+XhgUZbwyJZs5AJSSUmChA+KX8gyRzim/K037BYK5khHXOidSeiwNNDULASTrckXFDtcqHq3bBR26iQMfD/DLmgqsLGqdMA/zN//4TD3u9SjnGS34kpg1VOYubyIQCXAlYEpGZtGysRIj3F5djUF6z9yTkIcBmh4PL5LqaeG9ajxguu8b1k8dZ3bbTSPT3sogTAczmhHvYInT1JkMUcfjCsjLBAQwTx3d9gcCS4go6Ahmi2+i1WOhRXbstAiq4GKv5sJOoqV/ulpLwO/VMMmssOl0c97KV2XTphYMClynz4GHhzL0ydNOvqjYwJhVBHi3/S+BhPV4sSJNRiwBVKVKXCKbKuNvPYb8HCchcGFZtuXgn4i1+KirXYE/zTeNsQLxf+iwy9QfxL5mis9zE1QwJ05sz5ovmfDbkNBcBSgkBrOU5bTsgOuO1g1cyFS7C6b7fJnvzGC58ITNJ8ymxgxNxJsMXK55y5odaN7AGYAM5nE26nAZZl+jzxdjw3aKYKEpuIeidAWghu4OmCNgioc71a6im/SL3G+RhSqm/bvcqL1dJPTKP3Agn6gdatNaKphJSVX0DaJl2c2UmyxK4JPN+GXD2ra2PPotZ7FyRsdUKNl/hB3I4KR3ex47UDsJOLk5iGYiE4/J1ygvGUasb6Y8jGbr67GptERj11cLw6jVjUrG9e5eFMP284rLwv2NnbGGpaxM5Mm74hdJhGOyT3cl+NkrDcO7eui3avNqneQIkH3wJxJAyXeEfnVJ281ztzOXgpxXcX8pGC+6x3K8ZL072nAehB0GcxzfpndL7uXNRY/stQAGFmWY9zFSLBJWtlN3R5xz42PixyALOSvrvElAt1pZOftw7xd+9CC1/np2GyRmBsJdtcV5KqXi7VBWMbryr4DbQvOb3zqk/9ynv1EHgbhgVl0tCRxhE/wpZFX0kbGHaZ2ZZsSMWhoQSjCaX/w969J5RCe7+f34SlAav3y91KPHKsfxKxw0CMWMXoMUEl17izVqrLcQHkKvXmYgTvnibePcpVBNQO53ckTXHgxJy718hTefBTkzYQzStZNQm5UGhZgV2A1lm9+FA7u6A9ysyHn+nSjNKVFmQbt2Wyw9rLFQoWpyQYCM2q1O7h3XMvSII1vdUS10IihbgBvTtMxJRgvi8BIGNSapk0Vp31FM3exyKZyrhuEyyDbdGQholPy1xPIlbqkHjsoaeWIYweO/sFdjlHIcsRopglqdEWAYO6nCOY3fF92TdaKNtWFFozsMZtXfUbkP7suNZbkVY6pBxJyOWlLS1n0vmxT6J7Ez15cgACLTmzHgKYM6LwXUKbzy2EEAGuZ0wtiebmxqyxWzbg2kb+BtQ/jIr/Mh4zcDHk4z1GzVzI0z1STnOiJzNmoLAmMME6Z+nnADCW433OGErHKV81rIAKRBsGwH0hwvz0quozqjapIJKhU60CpqUppdzoTTxqM6xjoEJa0nfHAnpOT3YdQTJFZD0Bi1mPEFZzHOFOiq+TGrOAByWgvb5WZ9bxx9O5AebySYaBVvh5eK9udVrOiPNUqQ5xKUJbH3Y9NbO/lnGI13Aoquna4BfInId0yBnT33weBgxzc4PfVualVusRK54OvnKDfk5hSsfGJi5ew8WmksGu5O1KPbKMXIEUVKy8DGveNd6H3gYYLGbturprDH30do2PXMc18PaHdM6YsYTtTXenoAdw4+UzeBCYQTxJgwc4xXeNd+iEm5hhvFgGD/acap7WXNxXgNJc+Q3be/z+VzSurHnxC4PwWuzo+0WzH504icGerN32522P3sRRm9eCfeUW9tcV617D3csKHweOyFqUfx1skCEIY+jiTwNmfcwMwDK+lgolZBIMb1hyunKt2rNr00uQGsGKdcWixaG1hGfEPOIeUWx56Od/hOpFUYvXQtEPCGj0z92IAkC8Blxj5Dqfk8ELjw4Y14bCmvAWaqHJ19z2G+0HSstdHHMS+x0/iM7bECFS0R2qYBO4jzHiWWx9gdu1O/jTeOAJx771Q4ipJh5l8rFAUD2P8QX9e3xujEuTj7WxWLgyPqcJygvI4Aa7tIvnlZV0SOQ09QjVbEimW+HzQXk/9UEZ4D3w1MEaE23tkhX/EUgAwNynMsyss/InBS9vvTggvT+6bUb0Da7bGKgFB9spk2XmhHp76IRJ2RQ2kXl7qESNVQ27HKVIohCAQNjWTsui6KBKk+XudVJb3mUnsDce16rILd5J/4eAgOT0887er+l9yt95AvkP4NKSvUNc+biNdf/z3/YtKoWBNhhAgH9c+naqZpJ/DPoMmZ+Kx1MQyQ6vpxQOtATE4qjSqFwDV8RB9AnT46CiKaOFoyLigxeMUSYhi5QLFCtNd8CgphSbDnbyg5GRoKSHSyGKjkdkiVaMZCmfOhssysQ4nnUWNr9Ez5TY3pj9TnvMY1q+hN3OswLyDEIcLmr0VLizoTM0L2NgSkJvjBtbjA5pllhqrh+sxkoajfCpGk+Dy/jgWQ6L7CBGQnw5b9FDYiC8BGCpRuWvValIEZOiVvilMtYpWg5eFmNnzmKhxSCuxaQpQij0l1xMuirrbbPGTrvtM2JH8zC/6XzUHsp7Mqz3pkanHLrADstN+d8h/fb76ej0bVCU6NDkhhX2Ot9VvabqFjVrtOsUcAw43x8gHo+3mHIREEA7SPD34RDQKgsOlRwAq3GXFUTJswpGzI0Kzt5chcFQSYWPnPgKQZd1EXMnYIeKZbqEI7PT5dKVyU1LhRk1VV4K5PcUK5PNTAhvgfywBAlVIFONIMWKFDMRLlO2SgXSlImWqUy5XMWKkCyZspLbIUc75Ggxco264zT6CKcsr3N3zap40GGJ2qo2sk2wUryr5izYIWVWCaXMt2qK5K5AAZLcKOdKpsgsVe44g+nh5WtFO2dwUNkc/TigkqngxZsPX378BQgUJFiIUGHCRYgUJVqMWHHiJUiURJsOXXr0GTBkxJgJU2YFbsGSFWs2bD09QnH2F6XJkCX322zWbrX/ownSIhEY7LQLi6RNVIlTI4TPXvvstsdpZxx1zAYbrcKwkiZhIlwxJUslxc3hwEFAine69OjXZ8CiJe1BIBtEEdylEfPVuG9GkdRpOKXbakd0JA468ZuSK1+BPEUKLVfsgxJlypW6q0KVapWJhxq16jWos0KjHXp90aRFq2afHHTBOZQt0m01IiMJ8F6m8y665LIrrromC+26bDeN2ma7z265LccdH0377neP/4MwLdtxn6LijxEZiiVSGSNXKHupUveq1xqtzsjYxNTM3MJSb+Wsu91rmSGA/z3Ese4Rrq2dvYOjC5euXLtx687JvSc8SUcPSPti/4i8qtbNR4bxWMe+ncO4T4HO1Aj+9jjJ3e/29/RZilfe1A/j7y9tcMvBpiNt/4031jxNxt86fV+X+7QfF872D8ju6Gj77Gx6785jlK1t54l6Uhh/1sd+8ec2bec+1eepNgLdIBA1EfFEENQP4UQEIl5V7+Md9w4HjlxwyRXXPMWGp3mGZ3lubOfra6/T92k9OrALNnsOXLFlM65PP8fdXlXv7PraDhZu2nL0SBdX/cvcGNd1r7T3q4sOa2/fuWdr1/85ho7CgrTLcVM85RB732eOTf1q11heaPs4N6wn3Z09O4t9cFrDapWEmnkoH6yY0vZErhO9eXYUDHSDtAQ2MMaJwFz06c3xZMeIOmmgdeCXRDHZMKBGSuBVHSGJAjgxJBejI0wYD9Z0KbAALkeUV4ypIcDgyrJcIcmgMp9QLFZ0VAQIZvSKFXki6IifBV1aZEkIAQHBmINRW6IjQYY0KZEmLHQkZFS1JCz6QmFhAVyZs3YdJEYQ/8AG+IgMRcYxSUFHJbZJTEdwg0kJy28J6u2Gj0lGRrCM5VyjZC0mt6RSOA7zXaGJt6OiLwMAAAA=";

// src/report/fonts.ts
var face = (family, data, weight) => `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight};font-style:normal;font-display:swap}`;
function fontFaces() {
  return [face("RCR Serif", source_serif_4_latin_wght_normal_default, "200 900"), face("RCR Sans", ibm_plex_sans_latin_wght_normal_default, "100 700"), face("RCR Mono", ibm_plex_mono_latin_400_normal_default, "400")].join("\n");
}

// src/report/html.ts
var money = (n) => usd(n, { cents: n < 100 });
var KIND_COLOR = {
  standard: "var(--s-standard)",
  larger: "var(--s-larger)",
  "self-hosted": "var(--s-fee)"
};
var SEVERITY_LABEL = { high: "High impact", medium: "Medium impact", low: "Low impact" };
function renderHtml(r) {
  const { analysis: a, data } = r;
  const m = a.monthly;
  const s = a.settings;
  const f = m.factor;
  const series = [
    { key: "standard", label: "Standard runners", color: "var(--s-standard)" },
    { key: "larger", label: "Larger runners", color: "var(--s-larger)" },
    { key: "fee", label: `Self-hosted fee (scenario)`, color: "var(--s-fee)", hatch: true }
  ];
  const standardDaily = /* @__PURE__ */ new Map();
  const largerDaily = /* @__PURE__ */ new Map();
  for (const b of a.billed) {
    const d = (b.job.startedAt ?? b.run.createdAt).slice(0, 10);
    if (b.runner.kind === "standard") standardDaily.set(d, (standardDaily.get(d) ?? 0) + b.cost);
    if (b.runner.kind === "larger") largerDaily.set(d, (largerDaily.get(d) ?? 0) + b.cost);
  }
  const columns = a.daily.map((d) => ({
    label: new Date(d.day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    tip: new Date(d.day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }),
    values: [standardDaily.get(d.day) ?? 0, largerDaily.get(d.day) ?? 0, d.fee]
  }));
  const usedSeries = series.filter((_, k) => columns.some((c) => (c.values[k] ?? 0) > 0));
  const runnerRows = a.byRunner.slice(0, 10).map((b) => {
    const kind = b.key.startsWith("self-hosted") ? "self-hosted" : a.billed.find((x) => x.runner.sku === b.key && x.runner.kind !== "self-hosted")?.runner.kind ?? "standard";
    const cost = b.cost * f;
    const fee = b.fee * f;
    return {
      label: b.label,
      value: b.minutes * f,
      color: KIND_COLOR[kind],
      valueLabel: `${int(b.minutes * f)} min`,
      tip: `<strong>${escapeHtml(b.label)}</strong>${int(b.minutes * f)} minutes a month<br>${kind === "self-hosted" ? `Fee scenario <b>${money(fee)}</b>` : `Cost <b>${money(cost)}</b>`}`
    };
  });
  const repoCount = data.repos.length;
  const head = `
<header class="masthead">
  <div class="wrap">
    <p class="eyebrow">Runner Cost Report</p>
    <h1>${escapeHtml(r.title)}</h1>
    <p class="meta">${day(r.period.since)} to ${day(r.period.until)} <span>&middot;</span> ${r.period.days} days <span>&middot;</span> ${repoCount} ${repoCount === 1 ? "repository" : "repositories"} <span>&middot;</span> ${int(a.totals.jobs)} jobs in ${int(a.totals.runs)} runs</p>
    <button class="theme" type="button" aria-label="Switch color theme" data-theme-toggle>Theme</button>
  </div>
</header>`;
  const notes = [];
  if (data.demo) notes.push('<p class="note">Sample data for a fictional organization, generated for demonstration. No real repositories are shown.</p>');
  if (data.truncated) notes.push(`<p class="note warn">${escapeHtml(data.truncated)}</p>`);
  const tiles = `
<section class="tiles" aria-label="Summary">
  <div class="tile">
    <p class="tile-label">GitHub-hosted runners</p>
    <p class="tile-value">${money(m.grossCost)}<small>/month</small></p>
    <p class="tile-sub">${money(m.grossCost * 12)} a year at list price${m.includedMinutes ? `; ${money(m.netCost)} after ${PLAN_NAMES[s.plan]} plan minutes` : ""}</p>
  </div>
  <div class="tile tile-fee">
    <p class="tile-label"><span class="key hatch" aria-hidden="true"></span>Self-hosted fee, if introduced</p>
    <p class="tile-value">${money(m.fee)}<small>/month</small></p>
    <p class="tile-sub">${money(m.fee * 12)} a year at $${s.feePerMinute}/min for ${int(m.feeMinutes)} private minutes</p>
  </div>
  <div class="tile">
    <p class="tile-label">Savings identified</p>
    <p class="tile-value">${money(r.savings.savings)}<small>/month</small></p>
    <p class="tile-sub">${r.findings.length} ${r.findings.length === 1 ? "change" : "changes"}; ${m.grossCost > 0 ? `${pct(r.savings.savings / m.grossCost)} of hosted spend` : "no hosted spend"}</p>
  </div>
  <div class="tile">
    <p class="tile-label">Minutes per month</p>
    <p class="tile-value">${compact((a.totals.minutes.standard + a.totals.minutes.larger + a.totals.minutes["self-hosted"]) * f)}</p>
    <p class="tile-sub">${pct(share(a.totals.minutes["self-hosted"], a.totals))} self-hosted, ${pct(share(a.totals.minutes.larger, a.totals))} larger runners</p>
  </div>
</section>`;
  const legend = `<ul class="legend">${usedSeries.map((x) => `<li><span class="key${x.hatch ? " hatch" : ""}" style="--c:${x.color}"></span>${escapeHtml(x.label)}</li>`).join("")}</ul>`;
  const daily = `
<section class="panel">
  <div class="panel-head">
    <h2>Daily spend</h2>
    <p>List price of GitHub-hosted jobs per day, with the self-hosted fee scenario stacked on top.</p>
  </div>
  ${legend}
  <div class="chart-wrap">${stackedColumns(columns, series)}</div>
</section>`;
  const groupRows = a.bySelfHostedGroup.slice(0, 8).map((g) => `<tr><td>${escapeHtml(g.label)}</td><td class="num">${int(g.minutes * f)}</td><td class="num">${money(g.fee * f)}</td></tr>`).join("");
  const q = a.queue["self-hosted"];
  const shTotal = a.totals.feeMinutes + a.totals.publicSelfHostedMinutes;
  const compare = m.ownCost !== null ? horizontalBars([
    { label: "Your machines", value: m.ownCost, color: "var(--s-neutral)", valueLabel: money(m.ownCost), tip: `<strong>Your machines</strong>As configured in self-hosted-monthly-cost` },
    { label: "Machines + fee", value: m.ownCost + m.fee, color: "var(--s-fee)", valueLabel: money(m.ownCost + m.fee), tip: `<strong>Machines + fee</strong>${money(m.ownCost)} + ${money(m.fee)}` },
    { label: "GitHub-hosted", value: m.hostedEquivalent, color: "var(--s-standard)", valueLabel: money(m.hostedEquivalent), tip: `<strong>Same minutes on GitHub-hosted</strong>Standard runner list price` }
  ]) : horizontalBars([
    { label: "Fee scenario", value: m.fee, color: "var(--s-fee)", valueLabel: money(m.fee), tip: `<strong>Fee scenario</strong>${int(m.feeMinutes)} min at $${s.feePerMinute}` },
    { label: "GitHub-hosted", value: m.hostedEquivalent, color: "var(--s-standard)", valueLabel: money(m.hostedEquivalent), tip: `<strong>Same minutes on GitHub-hosted</strong>Standard runner list price` }
  ]);
  const scenario = shTotal === 0 ? `<section class="panel"><div class="panel-head"><h2>Self-hosted fee scenario</h2></div><p class="lede">No jobs ran on self-hosted runners in this period, so the proposed fee would not change your bill.</p></section>` : `
<section class="panel">
  <div class="panel-head">
    <h2>Self-hosted fee scenario</h2>
    <p>GitHub announced a $0.002 per minute platform fee for self-hosted runners in private repositories, then <a href="${escapeHtml(r.meta.feeSource)}">postponed it</a> without a new date.</p>
  </div>
  <p class="lede">At <b>$${s.feePerMinute}/min</b> you would pay <b>${money(m.fee)} a month</b>, ${money(m.fee * 12)} a year.${m.includedMinutes && m.fee - m.feeAfterAllowance >= 0.01 ? ` If unused plan minutes counted towards it: ${money(m.feeAfterAllowance)} a month.` : ""}</p>
  ${groupRows ? `<table class="data compact"><thead><tr><th>Runner group</th><th class="num">Minutes/month</th><th class="num">Fee/month</th></tr></thead><tbody>${groupRows}</tbody></table>` : ""}
  <h3>Compared with GitHub-hosted runners</h3>
  ${compare}
  ${m.ownCost === null ? '<p class="small">Set <code>self-hosted-monthly-cost</code> to include what your machines cost.</p>' : `<p class="small">About $${(m.ownCostPerMinute ?? 0).toFixed(4)} per busy minute on your own machines before the fee.</p>`}
  ${q ? `<p class="small">Queue time for self-hosted runners: ${duration(q.p50)} median, ${duration(q.p95)} at the 95th percentile.</p>` : ""}
</section>`;
  const runners = `
<section class="panel">
  <div class="panel-head">
    <h2>Minutes by runner</h2>
    <p>Billable minutes per month, each job rounded up to the minute.</p>
  </div>
  <ul class="legend">${["standard", "larger", "self-hosted"].filter((k) => a.totals.minutes[k] > 0).map((k) => `<li><span class="key" style="--c:${KIND_COLOR[k]}"></span>${k === "standard" ? "Standard" : k === "larger" ? "Larger" : "Self-hosted"}</li>`).join("")}</ul>
  ${horizontalBars(runnerRows)}
</section>`;
  const findings = `
<section class="findings" aria-labelledby="findings-title">
  <div class="section-head">
    <h2 id="findings-title">Savings opportunities</h2>
    <p>${r.findings.length ? `${r.findings.length} ${r.findings.length === 1 ? "change" : "changes"}, about <b>${money(r.savings.savings)} a month</b> at today's prices${r.savings.feeSavings >= 0.01 ? ` and ${money(r.savings.feeSavings)} more under the fee` : ""}. Overlapping suggestions are counted once.` : "Nothing worth changing was found in this period."}</p>
  </div>
  <ol class="finding-list">${r.findings.map(renderFinding).join("")}</ol>
</section>`;
  const maxWf = Math.max(...a.byWorkflow.map((w) => w.cost + w.fee), 1e-4);
  const workflows2 = `
<section class="panel wide">
  <div class="panel-head"><h2>Top workflows</h2><p>Per month. The fee column is the scenario, not a current charge.</p></div>
  <div class="table-wrap"><table class="data">
    <thead><tr><th>Workflow</th><th>Repository</th><th class="num">Runs</th><th class="num">Minutes</th><th class="num">Cost</th><th class="num">Fee scenario</th><th class="bar-col"><span class="sr">Share</span></th></tr></thead>
    <tbody>${a.byWorkflow.slice(0, 15).map(
    (w) => `<tr><td>${escapeHtml(w.label)}</td><td class="muted">${escapeHtml(w.repo ?? "")}</td><td class="num">${int(w.runs * f)}</td><td class="num">${int(w.minutes * f)}</td><td class="num">${money(w.cost * f)}</td><td class="num">${w.fee ? money(w.fee * f) : '<span class="muted">&ndash;</span>'}</td><td class="bar-col">${inlineBar((w.cost + w.fee) / maxWf)}</td></tr>`
  ).join("")}</tbody>
  </table></div>
</section>`;
  const vis = new Map(data.repos.map((x) => [x.fullName, x.private]));
  const repos2 = a.byRepo.length > 1 ? `
<section class="panel wide">
  <div class="panel-head"><h2>Repositories</h2><p>Per month. Standard runners in public repositories are free.</p></div>
  <div class="table-wrap"><table class="data">
    <thead><tr><th>Repository</th><th>Visibility</th><th class="num">Runs</th><th class="num">Minutes</th><th class="num">Cost</th><th class="num">Fee scenario</th></tr></thead>
    <tbody>${a.byRepo.map(
    (b) => `<tr><td>${escapeHtml(b.label)}</td><td class="muted">${vis.get(b.key) ? "Private" : "Public"}</td><td class="num">${int(b.runs * f)}</td><td class="num">${int(b.minutes * f)}</td><td class="num">${money(b.cost * f)}</td><td class="num">${b.fee ? money(b.fee * f) : '<span class="muted">&ndash;</span>'}</td></tr>`
  ).join("")}</tbody>
  </table></div>
</section>` : "";
  const method = `
<section class="method">
  <h2>How this is calculated</h2>
  <ul>
    <li>Data comes from the GitHub REST API: workflow runs, their jobs (all attempts) and the workflow files on the default branch. Nothing leaves your GitHub Actions runner.</li>
    <li>Each job is rounded up to the next whole minute and priced by its runner type, as GitHub bills it. Standard runners in public repositories are free; larger runners are always billed.</li>
    ${a.totals.freeMinutes > 0 ? `<li>${int(a.totals.freeMinutes * f)} minutes a month on standard runners in public repositories are free; at private-repository rates they would cost ${money(a.totals.freeValue * f)}.</li>` : ""}
    <li>Monthly figures scale the ${r.period.days}-day window to 30 days. Included plan minutes (${int(m.includedMinutes)}, ${PLAN_NAMES[s.plan]}) are applied with the OS multipliers: Linux 1, Windows 2, macOS 10.</li>
    <li>Self-hosted jobs are recognized by the <code>self-hosted</code> label or a runner that is not GitHub-hosted. The fee scenario applies to private repositories only.</li>
    <li>Rates: <a href="${escapeHtml(r.meta.ratesSource)}">GitHub Actions runner pricing</a>, effective ${escapeHtml(r.meta.ratesEffective)}, checked ${escapeHtml(r.meta.ratesChecked)}. List prices; discounts and contracts are not visible to the API.</li>
    ${a.guessedRunners.length ? `<li>Larger runner sizes were inferred from labels: ${a.guessedRunners.map((g) => `<code>${escapeHtml(g)}</code>`).join(", ")}. Set <code>runner-map</code> for exact prices.</li>` : ""}
  </ul>
  <p class="colophon">Runner Cost Report ${escapeHtml(r.meta.version)} &middot; generated ${day(data.generatedAt)}</p>
</section>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Runner Cost Report: ${escapeHtml(r.title)}</title>
<style>
${fontFaces()}
${CSS}
</style>
</head>
<body>
${head}
<main class="wrap">
${notes.join("\n")}
${tiles}
${daily}
<div class="grid-2">
${runners}
${scenario}
</div>
${findings}
${workflows2}
${repos2}
${method}
</main>
<div class="tooltip" role="tooltip" hidden></div>
<script>${SCRIPT}</script>
</body>
</html>
`;
}
function renderFinding(fd, i) {
  const save = fd.savings === null ? '<span class="save-na">Depends on setup</span>' : `${money(fd.savings)}<small>/month</small>`;
  const rows = fd.items.slice(0, 8).map(
    (it) => `<tr><td>${escapeHtml(it.workflow)}</td><td class="muted">${escapeHtml(it.repo)}</td><td>${escapeHtml(it.detail)}</td><td class="num">${fd.savings === null ? '<span class="muted">&ndash;</span>' : money(it.savings + it.feeSavings)}</td></tr>`
  ).join("");
  const more = fd.items.length > 8 ? `<p class="small">and ${fd.items.length - 8} more in the JSON and CSV output.</p>` : "";
  return `
<li class="finding sev-${fd.severity}">
  <div class="finding-head">
    <span class="finding-n">${String(i + 1).padStart(2, "0")}</span>
    <div class="finding-title">
      <h3>${escapeHtml(fd.title)}</h3>
      <p class="tags"><span class="sev"><span class="sev-mark" aria-hidden="true"></span>${SEVERITY_LABEL[fd.severity]}</span><span>Confidence: ${fd.confidence}</span>${fd.feeSavings >= 0.01 ? `<span>+${money(fd.feeSavings)}/month under the fee</span>` : ""}</p>
    </div>
    <p class="finding-save">${save}</p>
  </div>
  <p class="finding-summary">${escapeHtml(fd.summary)}</p>
  <div class="table-wrap"><table class="data compact"><thead><tr><th>Workflow</th><th>Repository</th><th>Finding</th><th class="num">Per month</th></tr></thead><tbody>${rows}</tbody></table></div>
  ${more}
  <details class="fix"><summary>Suggested change</summary><pre><code>${escapeHtml(fd.fix)}</code></pre>${fd.docs ? `<p class="small"><a href="${escapeHtml(fd.docs)}">GitHub documentation</a></p>` : ""}</details>
</li>`;
}
function share(n, t) {
  const all = t.minutes.standard + t.minutes.larger + t.minutes["self-hosted"];
  return all ? n / all : 0;
}
function compact(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(1)}K`;
  return int(n);
}
var CSS = `
:root{
  color-scheme:light;
  --bg:#f6f5f1;--surface:#ffffff;--ink:#1c2026;--ink-2:#545b66;--ink-3:#7b828c;--rule:#e3e0d8;--rule-2:#efece5;
  --s-standard:#257de0;--s-larger:#f47230;--s-fee:#00a383;--s-neutral:#8d949e;
  --sev-high:#c2410c;--sev-medium:#a16207;--sev-low:#6b7280;
  --link:#1b5fb4;--code-bg:#f1efe9;
  --serif:"RCR Serif",Georgia,"Times New Roman",serif;
  --sans:"RCR Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"RCR Mono",ui-monospace,"SFMono-Regular",Menlo,monospace;
}
@media (prefers-color-scheme:dark){
  :root:where(:not([data-theme="light"])){
    color-scheme:dark;
    --bg:#111317;--surface:#191c21;--ink:#ecebe7;--ink-2:#a9afb8;--ink-3:#868d97;--rule:#2b2f36;--rule-2:#22262c;
    --s-standard:#338ced;--s-larger:#e76624;--s-fee:#00a888;--s-neutral:#6f7680;
    --sev-high:#f08a5d;--sev-medium:#e0b341;--sev-low:#9aa1ab;--link:#7fb3f5;--code-bg:#22262c;
  }
}
:root[data-theme="dark"]{
  color-scheme:dark;
  --bg:#111317;--surface:#191c21;--ink:#ecebe7;--ink-2:#a9afb8;--ink-3:#868d97;--rule:#2b2f36;--rule-2:#22262c;
  --s-standard:#338ced;--s-larger:#e76624;--s-fee:#00a888;--s-neutral:#6f7680;
  --sev-high:#f08a5d;--sev-medium:#e0b341;--sev-low:#9aa1ab;--link:#7fb3f5;--code-bg:#22262c;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.55 var(--sans);font-feature-settings:"tnum" 1}
a{color:var(--link);text-underline-offset:2px}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--link);outline-offset:2px;border-radius:2px}
code{font:13px/1.4 var(--mono);background:var(--code-bg);padding:.08em .35em;border-radius:3px}
h1,h2,h3{text-wrap:balance}
.wrap{max-width:76rem;margin:0 auto;padding:0 24px}
.masthead{border-bottom:1px solid var(--rule);background:var(--surface)}
.masthead .wrap{position:relative;padding-top:40px;padding-bottom:30px}
.eyebrow{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-2)}
h1{margin:0;font:600 clamp(30px,4.4vw,46px)/1.08 var(--serif);letter-spacing:-.01em;word-break:break-word}
.meta{margin:12px 0 0;color:var(--ink-2)}
.meta span{color:var(--ink-3);padding:0 .2em}
.theme{position:absolute;top:40px;right:24px;font:500 12px var(--sans);color:var(--ink-2);background:transparent;border:1px solid var(--rule);border-radius:999px;padding:5px 12px;cursor:pointer}
.theme:hover{color:var(--ink);border-color:var(--ink-3)}
main{padding-top:28px;padding-bottom:64px}
.note{margin:0 0 20px;padding:12px 16px;border-left:3px solid var(--s-standard);background:var(--surface);color:var(--ink-2)}
.note.warn{border-left-color:var(--sev-high)}
.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--rule);background:var(--surface);border-radius:6px;margin-bottom:24px}
.tile{padding:22px 22px 20px;border-left:1px solid var(--rule)}
.tile:first-child{border-left:0}
.tile-label{margin:0;font-size:13px;font-weight:500;color:var(--ink-2);display:flex;align-items:center;gap:8px}
.tile-value{margin:8px 0 6px;font:600 34px/1.05 var(--serif);letter-spacing:-.01em;font-variant-numeric:tabular-nums lining-nums}
.tile-value small{font:400 14px var(--sans);color:var(--ink-3);margin-left:4px;letter-spacing:0}
.tile-sub{margin:0;font-size:13px;color:var(--ink-2)}
.panel{background:var(--surface);border:1px solid var(--rule);border-radius:6px;padding:24px;margin-bottom:24px;min-width:0}
.panel-head{margin-bottom:16px}
.panel-head h2,.section-head h2,.method h2{margin:0 0 4px;font:600 21px/1.25 var(--serif)}
.panel-head p,.section-head p{margin:0;color:var(--ink-2);max-width:68ch}
.panel h3{margin:22px 0 10px;font-size:14px;font-weight:600}
.lede{margin:0 0 14px;font-size:16px;max-width:60ch}
.small{margin:10px 0 0;font-size:13px;color:var(--ink-2)}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;align-items:start}
.grid-2 .panel{margin-bottom:24px}
.legend{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 10px;padding:0;font-size:13px;color:var(--ink-2)}
.legend li{display:flex;align-items:center;gap:7px}
.key{display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--c,var(--s-fee))}
.key.hatch{background:repeating-linear-gradient(45deg,var(--c,var(--s-fee)) 0 2px,color-mix(in srgb,var(--c,var(--s-fee)) 28%,transparent) 2px 5px)}
.chart-wrap{overflow-x:auto}
.chart{display:block;width:100%;min-width:560px;height:auto;overflow:visible}
.chart .grid{stroke:var(--rule-2);stroke-width:1}
.chart .axis{stroke:var(--rule);stroke-width:1}
.chart .tick{fill:var(--ink-3);font:11px var(--sans)}
.chart .hit{fill:transparent;cursor:default}
.chart .hit:hover{fill:var(--ink);fill-opacity:.04}
.hbars{display:grid;gap:10px}
.hbar{display:grid;grid-template-columns:minmax(120px,38%) 1fr auto;align-items:center;gap:12px;font-size:13px}
.hbar-label{color:var(--ink);overflow-wrap:anywhere}
.hbar-track{height:12px;position:relative}
.hbar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0}
.hbar-value{color:var(--ink-2);font-variant-numeric:tabular-nums;min-width:5.5em;text-align:right}
.hbar:hover .hbar-label{text-decoration:underline;text-decoration-color:var(--ink-3)}
.table-wrap{overflow-x:auto}
table.data{width:100%;border-collapse:collapse;font-size:13.5px}
table.data th{font-weight:600;text-align:left;color:var(--ink-2);font-size:12px;padding:0 10px 8px;border-bottom:1px solid var(--rule);white-space:nowrap}
table.data td{padding:9px 10px;border-bottom:1px solid var(--rule-2);vertical-align:top}
table.data tr:last-child td{border-bottom:0}
table.data th:first-child,table.data td:first-child{padding-left:0}
table.data th:last-child,table.data td:last-child{padding-right:0}
table.compact td{padding-top:7px;padding-bottom:7px}
.num{text-align:right!important;font-variant-numeric:tabular-nums;white-space:nowrap}
.muted{color:var(--ink-2)}
.bar-col{width:18%;min-width:90px}
.ibar{display:block;height:8px;margin-top:6px}
.ibar span{display:block;height:100%;border-radius:0 4px 4px 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.findings{margin:8px 0 24px}
.section-head{margin:0 0 14px}
.finding-list{list-style:none;margin:0;padding:0;background:var(--surface);border:1px solid var(--rule);border-radius:6px}
.finding{padding:22px 24px;border-top:1px solid var(--rule)}
.finding:first-child{border-top:0}
.finding-head{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:start}
.finding-n{width:28px;font:500 13px var(--mono);color:var(--ink-3);padding-top:4px}
.finding-title h3{margin:0;font:600 18px/1.3 var(--serif)}
.tags{display:flex;flex-wrap:wrap;gap:4px 16px;margin:6px 0 0;font-size:12.5px;color:var(--ink-2)}
.sev{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--ink)}
.sev-mark{width:8px;height:8px;border-radius:50%;background:var(--sev-low)}
.sev-high .sev-mark{background:var(--sev-high)}
.sev-medium .sev-mark{background:var(--sev-medium)}
.finding-save{margin:0;font:600 24px/1.1 var(--serif);white-space:nowrap;font-variant-numeric:tabular-nums lining-nums}
.finding-save small{font:400 13px var(--sans);color:var(--ink-3);margin-left:3px}
.save-na{font:500 13px var(--sans);color:var(--ink-2)}
.finding-summary{margin:12px 0 14px 0;max-width:72ch;color:var(--ink-2)}
.finding .table-wrap,.finding .fix,.finding-summary,.finding>.small{margin-left:44px}
.fix{margin-top:12px}
.fix summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--link)}
.fix pre{margin:10px 0 0;padding:14px 16px;background:var(--code-bg);border-radius:4px;overflow-x:auto}
.fix pre code{background:none;padding:0}
.wide{margin-bottom:24px}
.method{padding:8px 0 0;color:var(--ink-2);font-size:13.5px;max-width:80ch}
.method h2{color:var(--ink);font-size:18px;margin-bottom:8px}
.method ul{padding-left:18px;margin:0}
.method li{margin:4px 0}
.colophon{margin-top:18px;color:var(--ink-3);font-size:12.5px}
.tooltip{position:fixed;z-index:10;pointer-events:none;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:6px;padding:8px 10px;font-size:12.5px;line-height:1.5;box-shadow:0 4px 18px rgb(0 0 0 / .12);max-width:260px}
.tooltip strong{display:block;margin-bottom:2px}
.tooltip b{float:right;margin-left:16px;font-weight:600;font-variant-numeric:tabular-nums}
.tooltip .k{display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--c);margin-right:6px}
@media (max-width:980px){
  .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}
  .tile:nth-child(3){border-left:0}
  .tile:nth-child(n+3){border-top:1px solid var(--rule)}
  .grid-2{grid-template-columns:1fr;gap:0}
}
@media (max-width:620px){
  .wrap{padding:0 16px}
  .tiles{grid-template-columns:1fr}
  .tile{border-left:0;border-top:1px solid var(--rule)}
  .tile:first-child{border-top:0}
  .theme{top:16px;right:16px}
  .masthead .wrap{padding-top:48px}
  .panel{padding:18px}
  .finding{padding:18px}
  .finding-head{grid-template-columns:1fr;gap:6px}
  .finding-n{display:none}
  .finding .table-wrap,.finding .fix,.finding-summary,.finding>.small{margin-left:0}
  .table-wrap table.data{min-width:520px}
  .hbar{grid-template-columns:1fr auto}
  .hbar-track{grid-column:1/-1;order:3}
}
@media print{
  body{background:#fff;font-size:12px}
  .theme,.tooltip{display:none!important}
  .panel,.tiles,.finding-list{break-inside:avoid;border-color:#ccc}
  details.fix{display:none}
  .masthead{border:0}
}
@media (prefers-reduced-motion:no-preference){
  .hbar-fill,.ibar span{transition:opacity .15s}
}
`;
var SCRIPT = `
(function(){
  var root=document.documentElement,key='rcr-theme';
  try{var saved=localStorage.getItem(key);if(saved)root.dataset.theme=saved;}catch(e){}
  var btn=document.querySelector('[data-theme-toggle]');
  if(btn)btn.addEventListener('click',function(){
    var dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme=dark?'light':'dark';
    try{localStorage.setItem(key,root.dataset.theme);}catch(e){}
  });
  var tip=document.querySelector('.tooltip');
  function place(ev){
    var w=tip.offsetWidth,h=tip.offsetHeight,x=ev.clientX+14,y=ev.clientY+14;
    if(x+w>innerWidth-8)x=ev.clientX-w-14;
    if(y+h>innerHeight-8)y=ev.clientY-h-14;
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  document.addEventListener('pointermove',function(ev){
    var t=ev.target.closest&&ev.target.closest('[data-tip]');
    if(!t){tip.hidden=true;return;}
    if(tip.dataset.src!==t.dataset.tip){tip.innerHTML=t.dataset.tip;tip.dataset.src=t.dataset.tip;}
    tip.hidden=false;place(ev);
  });
  document.addEventListener('pointerleave',function(){tip.hidden=true;});
})();
`;

// src/report/markdown.ts
var bar = (share2, width = 16) => {
  const units = Math.max(0, Math.min(width * 8, Math.round(share2 * width * 8)));
  const full = "\u2588".repeat(Math.floor(units / 8));
  const part = units % 8 ? String.fromCodePoint(9616 - units % 8) : "";
  return full + part || "\u258F";
};
var money2 = (n) => usd(n, { cents: n < 100 });
function renderMarkdown(r, opts = {}) {
  const { analysis: a, data } = r;
  const m = a.monthly;
  const s = a.settings;
  const rows = opts.maxRows ?? 10;
  const out = [];
  const push = (...l) => out.push(...l);
  if (opts.marker) push(`<!-- ${opts.marker} -->`);
  push(`## Runner Cost Report`, "");
  const repoCount = data.repos.length;
  push(
    `**${cell(r.title)}** &middot; ${repoCount} ${repoCount === 1 ? "repository" : "repositories"} &middot; ${day(r.period.since)} to ${day(r.period.until)} (${r.period.days} days) &middot; ${int(a.totals.jobs)} jobs in ${int(a.totals.runs)} runs`,
    ""
  );
  if (data.demo) push("> [!NOTE]", "> Sample data for a fictional organization, generated for demonstration.", "");
  if (data.truncated) push("> [!WARNING]", `> ${data.truncated}`, "");
  const annual = (n) => money2(n * 12);
  push("| | Per month | Per year |", "|:--|--:|--:|");
  push(`| **GitHub-hosted runners**, list price | **${money2(m.grossCost)}** | ${annual(m.grossCost)} |`);
  if (m.includedMinutes > 0) {
    push(`| After ${int(m.includedMinutes)} included minutes (${PLAN_NAMES[s.plan]} plan) | ${money2(m.netCost)} | ${annual(m.netCost)} |`);
  }
  push(
    `| **Self-hosted runner fee** at $${s.feePerMinute}/min, if introduced | **${money2(m.fee)}** | ${annual(m.fee)} |`,
    `| **Savings identified** below | **${money2(r.savings.savings)}** | ${annual(r.savings.savings)} |`,
    ""
  );
  push(
    `<sub>${r.period.days === 30 ? "Monthly figures cover the last 30 days." : `Monthly figures are the ${r.period.days}-day window scaled to 30 days.`} Prices are GitHub list prices checked ${r.meta.ratesChecked}; your invoice can differ with discounts or contracts.` + (a.totals.freeMinutes > 0 ? ` ${int(a.totals.freeMinutes * m.factor)} minutes a month on standard runners in public repositories are free (worth ${money2(a.totals.freeValue * m.factor)} at private-repository rates).` : "") + "</sub>",
    ""
  );
  push("### Self-hosted runner fee scenario", "");
  if (a.totals.feeMinutes + a.totals.publicSelfHostedMinutes === 0) {
    push("No jobs ran on self-hosted runners in this period, so the proposed fee would not change your bill.", "");
  } else {
    push(
      `GitHub announced a platform fee of $0.002 per minute for self-hosted runners in private repositories and then [postponed it](${r.meta.feeSource}) without a new date. At **$${s.feePerMinute}/min**, your **${int(m.feeMinutes)} private self-hosted minutes** a month would cost **${money2(m.fee)} a month** (${annual(m.fee)} a year).`,
      ""
    );
    const extra = [];
    if (m.includedMinutes > 0 && m.fee - m.feeAfterAllowance >= 0.01) {
      extra.push(`If unused included minutes also covered self-hosted jobs, it would be ${money2(m.feeAfterAllowance)} a month.`);
    }
    if (a.totals.publicSelfHostedMinutes > 0) {
      extra.push(`${int(a.totals.publicSelfHostedMinutes * m.factor)} self-hosted minutes in public repositories are exempt.`);
    }
    if (extra.length) push(extra.join(" "), "");
    if (a.bySelfHostedGroup.length) {
      push("| Runner group | Minutes | Fee per month | |", "|:--|--:|--:|:--|");
      const max = Math.max(...a.bySelfHostedGroup.map((g) => g.fee), 1e-4);
      for (const g of a.bySelfHostedGroup.slice(0, rows)) {
        push(`| ${cell(g.label)} | ${int(g.minutes * m.factor)} | ${money2(g.fee * m.factor)} | ${bar(g.fee / max, 12)} |`);
      }
      push("");
    }
    if (m.ownCost !== null && m.ownCostPerMinute !== null) {
      const total = m.ownCost + m.fee;
      push(
        `Your own runners cost ${money2(m.ownCost)} a month, about $${m.ownCostPerMinute.toFixed(4)} per busy minute. With the fee that becomes ${money2(total)}. The same private minutes on GitHub-hosted runners would cost ${money2(m.hostedEquivalent)} at list price` + (total > m.hostedEquivalent ? ", so moving them to GitHub-hosted runners would be cheaper." : ", so self-hosting stays cheaper."),
        ""
      );
    } else {
      push(
        `For comparison, the same private minutes on GitHub-hosted runners would cost ${money2(m.hostedEquivalent)} a month at list price. Set \`self-hosted-monthly-cost\` to compare with what your machines cost.`,
        ""
      );
    }
    const q = a.queue["self-hosted"];
    if (q) push(`Jobs waited ${duration(q.p50)} for a self-hosted runner at the median and ${duration(q.p95)} at the 95th percentile.`, "");
  }
  push("### Where the money goes", "");
  const runnerTotal = a.byRunner.reduce((t, b) => t + b.minutes, 0) || 1;
  push("| Runner | Minutes | Share | Cost per month | Fee scenario |", "|:--|--:|:--|--:|--:|");
  for (const b of a.byRunner.slice(0, rows)) {
    push(
      `| ${cell(b.label)} | ${int(b.minutes * m.factor)} | ${bar(b.minutes / runnerTotal)} ${pct(b.minutes / runnerTotal)} | ${money2(b.cost * m.factor)} | ${b.fee ? money2(b.fee * m.factor) : "&ndash;"} |`
    );
  }
  push("");
  push("<details><summary>Top workflows</summary>", "");
  push("| Workflow | Repository | Runs | Minutes | Cost per month | Fee scenario |", "|:--|:--|--:|--:|--:|--:|");
  for (const w of a.byWorkflow.slice(0, rows)) {
    push(`| ${cell(w.label)} | ${cell(w.repo ?? "")} | ${int(w.runs * m.factor)} | ${int(w.minutes * m.factor)} | ${money2(w.cost * m.factor)} | ${w.fee ? money2(w.fee * m.factor) : "&ndash;"} |`);
  }
  push("", "</details>", "");
  if (a.byRepo.length > 1) {
    push("<details><summary>By repository</summary>", "");
    push("| Repository | Visibility | Minutes | Cost per month | Fee scenario |", "|:--|:--|--:|--:|--:|");
    const vis = new Map(data.repos.map((x) => [x.fullName, x.private ? "private" : "public"]));
    for (const b of a.byRepo.slice(0, rows * 2)) {
      push(`| ${cell(b.label)} | ${vis.get(b.key) ?? ""} | ${int(b.minutes * m.factor)} | ${money2(b.cost * m.factor)} | ${b.fee ? money2(b.fee * m.factor) : "&ndash;"} |`);
    }
    push("", "</details>", "");
  }
  push("### Savings opportunities", "");
  if (!r.findings.length) push("Nothing worth changing was found in this period.", "");
  r.findings.forEach((f, i) => push(...renderFinding2(f, i + 1, rows)));
  push("### How this is calculated", "");
  push(
    `- Every job is rounded up to the next whole minute and priced by its runner type, as GitHub bills it. Standard runners in public repositories are free.`,
    `- Rates: [GitHub runner pricing](${r.meta.ratesSource}), effective ${r.meta.ratesEffective}, checked ${r.meta.ratesChecked}. Included minutes use the OS multipliers (Linux 1, Windows 2, macOS 10).`,
    `- Self-hosted jobs are recognized by the \`self-hosted\` label or a non-GitHub runner. The fee applies to private repositories only.`
  );
  if (a.guessedRunners.length) {
    push(`- Larger runner sizes were inferred from labels (${a.guessedRunners.map((g) => `\`${cell(g)}\``).join(", ")}). Set \`runner-map\` for exact prices.`);
  }
  push("");
  const links = [];
  if (opts.artifactUrl) links.push(`[Full report (HTML)](${opts.artifactUrl})`);
  links.push(`Runner Cost Report ${r.meta.version}`);
  push(`<sub>${links.join(" &middot; ")}</sub>`, "");
  return out.join("\n");
}
function renderFinding2(f, n, rows) {
  const out = [];
  const save = f.savings === null ? "saving depends on your setup" : `save about ${money2(f.savings)} a month` + (f.feeSavings >= 0.01 ? ` (plus ${money2(f.feeSavings)} under the fee)` : "");
  out.push(`#### ${n}. ${f.title}`, "", `**${capitalize(f.severity)} impact**, ${save}. ${f.summary}`, "");
  out.push("| Workflow | Repository | Finding | Per month |", "|:--|:--|:--|--:|");
  for (const i of f.items.slice(0, rows)) {
    const val = f.savings === null ? "&ndash;" : money2(i.savings + i.feeSavings);
    out.push(`| ${cell(i.workflow)} | ${cell(i.repo)} | ${cell(i.detail)} | ${val} |`);
  }
  if (f.items.length > rows) out.push(`| | | and ${f.items.length - rows} more | |`);
  out.push("", "<details><summary>Suggested change</summary>", "", "```yaml", f.fix, "```", "");
  if (f.docs) out.push(`[Documentation](${f.docs})`, "");
  out.push("</details>", "");
  return out;
}
var capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// src/write.ts
async function writeReport(r, dir) {
  await (0, import_promises.mkdir)(dir, { recursive: true });
  const files = {
    dir,
    html: (0, import_node_path.join)(dir, "report.html"),
    markdown: (0, import_node_path.join)(dir, "report.md"),
    json: (0, import_node_path.join)(dir, "report.json"),
    csv: (0, import_node_path.join)(dir, "jobs.csv"),
    badge: (0, import_node_path.join)(dir, "badge.svg")
  };
  await Promise.all([
    (0, import_promises.writeFile)(files.html, renderHtml(r)),
    (0, import_promises.writeFile)(files.markdown, renderMarkdown(r)),
    (0, import_promises.writeFile)(files.json, renderJson(r)),
    (0, import_promises.writeFile)(files.csv, renderCsv(r)),
    (0, import_promises.writeFile)(files.badge, renderBadge(r))
  ]);
  return files;
}

// src/cli.ts
var HELP = `Runner Cost Report ${VERSION}

Usage:
  runner-cost-report --repo owner/name [options]
  runner-cost-report --org name [options]
  runner-cost-report --demo [options]

Options:
  --repo <list>              Repositories, comma separated
  --org <name>               Scan every repository of an organization or user
  --days <n>                 Window in days, 1 to 90 (default 30)
  --plan <plan>              free, pro, team, enterprise or none (default none)
  --included-minutes <n>     Override the plan's included minutes
  --fee <usd>                Self-hosted fee per minute (default 0.002)
  --self-hosted-cost <usd>   Monthly cost of your own runner machines
  --runner-map <map>         "label: sku" pairs, comma separated
  --exclude <list>           Repository patterns to skip
  --max-runs <n>             Stop after this many runs (default 3000)
  --out <dir>                Output directory (default ./runner-cost-report)
  --demo                     Use sample data for a fictional organization
  -h, --help                 Show this help
`;
function token() {
  const env = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (env) return env;
  try {
    return (0, import_node_child_process.execFileSync)("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    throw new InputError("No token: set GITHUB_TOKEN or sign in with the GitHub CLI (gh auth login).");
  }
}
async function main() {
  const { values } = (0, import_node_util.parseArgs)({
    options: {
      repo: { type: "string" },
      org: { type: "string" },
      days: { type: "string" },
      plan: { type: "string" },
      "included-minutes": { type: "string" },
      fee: { type: "string" },
      "self-hosted-cost": { type: "string" },
      "runner-map": { type: "string" },
      exclude: { type: "string" },
      "max-runs": { type: "string" },
      out: { type: "string" },
      demo: { type: "boolean" },
      help: { type: "boolean", short: "h" }
    }
  });
  if (values.help || !values.repo && !values.org && !values.demo) {
    process.stdout.write(HELP);
    return;
  }
  const days = parseNumber("days", values.days, { min: 1, max: 90, integer: true }) ?? 30;
  const settings = buildSettings({
    plan: values.plan,
    includedMinutes: values["included-minutes"],
    fee: values.fee,
    selfHostedMonthlyCost: values["self-hosted-cost"],
    runnerMap: values["runner-map"]
  });
  let data;
  if (values.demo) {
    data = demoDataset(/* @__PURE__ */ new Date(), days);
  } else {
    const repos2 = parseList(values.repo);
    const api = new GitHubApi({ token: token(), userAgent: `runner-cost-report-cli/${VERSION}`, log: (m2) => process.stderr.write(`${m2}
`) });
    data = await collect(api, {
      repos: repos2,
      owner: values.org ?? (repos2[0] ?? "").split("/")[0],
      days,
      exclude: parseList(values.exclude),
      includeArchived: false,
      includeForks: false,
      maxRuns: parseNumber("max-runs", values["max-runs"], { min: 1, integer: true }) ?? 3e3,
      concurrency: 6,
      log: (m2) => process.stderr.write(`${m2}
`)
    });
    process.stderr.write(`${api.requests} API requests
`);
  }
  const report = buildReport(data, settings, VERSION);
  const files = await writeReport(report, values.out ?? "runner-cost-report");
  const m = report.analysis.monthly;
  process.stdout.write(
    [
      `Hosted runners       ${usd(m.grossCost)} / month`,
      `Self-hosted fee      ${usd(m.fee)} / month (scenario at $${settings.feePerMinute}/min)`,
      `Savings identified   ${usd(report.savings.savings)} / month in ${report.findings.length} findings`,
      `Report               ${files.html}`,
      ""
    ].join("\n")
  );
}
main().catch((err) => {
  process.stderr.write(`${err instanceof Error ? err.message : String(err)}
`);
  process.exitCode = 1;
});
