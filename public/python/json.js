var $builtinmodule = function(name) {
  var mod = {};


  var dumps_f = function(kwa) {
    Sk.builtin.pyCheckArgs("dumps", arguments, 1, Infinity, true, false);

    var args      = Array.prototype.slice.call(arguments, 1),
        // kwargs    = new Sk.builtins.dict(kwa),
        // sort_keys = false,
        // stringify_opts, default_, jsobj, str;

    jsobj  = Sk.ffi.remapToJs(args[0]);

    // may need to create a clone of this to have more control/options
    str = JSON.stringify(jsobj);

    return new Sk.builtin.str(str);
  };

  dumps_f.co_kwargs = true;
  mod.dumps = new Sk.builtin.func(dumps_f);

  // encoding[, cls[, object_hook[, parse_float[, parse_int[, parse_constant[, object_pairs_hook[, **kw]]]]]]]
  var loads_f = function(kwa) {
    Sk.builtin.pyCheckArgs("loads", arguments, 1, Infinity, true, false);

    var args   = Array.prototype.slice.call(arguments, 1),
        kwargs = new Sk.builtins.dict(kwa),
        str, obj;

    kwargs = Sk.ffi.remapToJs(kwargs);
    str    = args[0].v;
    obj    = JSON.parse(str);

    return Sk.ffi.remapToPy(obj);
  };

  loads_f.co_kwargs = true;
  mod.loads = new Sk.builtin.func(loads_f);

  return mod;
};