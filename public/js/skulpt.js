var skulpt = new function() {
  var self = this;

  this.externalLibs = {
    './ev3dev2/__init__.py': false,
    './ev3dev2/motor.py': 'ev3dev2/motor.py?v=d118b16a',
    './ev3dev2/sound.py': 'ev3dev2/sound.py?v=ec3085ff',
    './ev3dev2/button.py': 'ev3dev2/button.py?v=a7f892ad',
    './ev3dev2/sensor/__init__.py': 'ev3dev2/sensor/__init__.py?v=6d1f054c',
    './ev3dev2/sensor/lego.py': 'ev3dev2/sensor/lego.py?v=9fa3d991',
    './ev3dev2/sensor/virtual.py': 'ev3dev2/sensor/virtual.py?v=87e8a6c4',
    './simPython.js': 'js/simPython.js?v=5b773567',
    './pybricks/__init__.py': false,
    './pybricks/parameters.py': 'pybricks/parameters.py?v=2db482b9',
    './pybricks/tools.py': 'pybricks/tools.py?v=20eafcfc',
    './pybricks/hubs.py': 'pybricks/hubs.py?v=7fa5cb11',
    './pybricks/ev3devices.py': 'pybricks/ev3devices.py?v=bc0d0d9f',
    './pybricks/robotics.py': 'pybricks/robotics.py?v=bf287d71',
    './ev3dev2/Training_Wheels.py': 'ev3dev2/Training_Wheels.py?v=ad06cf56',
    './nn.py': 'python/nn.py?v=ad06cf56',
    './gearsbot.py': 'python/gearsbot.py?v=ad06cf56',
    './json.js': 'python/json.js?v=ad06cf56',
  };
  this.preloadedLibs = {};

  // Run on page load
  this.init = function() {
    Sk.configure({
      output: self.outf,
      read: self.builtinRead,
      __future__: Sk.python3
    });
    Sk.execLimit = 5000;
    Sk.builtins.open = function (filename, mode, buffering) {
      const name = Sk.ffi.remapToJs(filename);
      const m = mode === undefined ? "r" : Sk.ffi.remapToJs(mode);

      if (!m.includes("r")) {
        throw new Sk.builtin.NotImplementedError("Only read mode is supported");
      }

      const content = self.builtinRead(name);
      return self.makeFileObject(name, m, content);
    };

    self.preload();
  };

  this.makeFileObject = function(name, mode, content) {
    const isWrite = mode.includes("w");
    const isAppend = mode.includes("a");
    const isRead = mode.includes("r") || mode.includes("+");

    // if (!isWrite && !isAppend && !vfs.has(name)) {
    //   throw new Sk.builtin.IOError(`No such file: '${name}'`);
    // }

    // let buffer = isWrite ? "" : (vfs.get(name) ?? "");
    let buffer = content;
    let pos = isAppend ? buffer.length : 0;
    let closed = false;

    const ensureOpen = () => {
      if (closed) {
        throw new Sk.builtin.ValueError("I/O operation on closed file.");
      }
    };

    const fileObj = {
      read: new Sk.builtin.func((sizePy) => {
        ensureOpen();
        if (!isRead && !mode.includes("+")) {
          throw new Sk.builtin.IOError("File not open for reading");
        }
        const size =
          sizePy === undefined || Sk.builtin.checkNone(sizePy)
            ? -1
            : Sk.ffi.remapToJs(sizePy);

        const chunk = size < 0 ? buffer.slice(pos) : buffer.slice(pos, pos + size);
        pos += chunk.length;
        return new Sk.builtin.str(chunk);
      }),

      readline: new Sk.builtin.func(() => {
        ensureOpen();
        const nl = buffer.indexOf("\n", pos);
        const end = nl === -1 ? buffer.length : nl + 1;
        const line = buffer.slice(pos, end);
        pos = end;
        return new Sk.builtin.str(line);
      }),

      write: new Sk.builtin.func((dataPy) => {
        ensureOpen();
        if (!isWrite && !isAppend && !mode.includes("+")) {
          throw new Sk.builtin.IOError("File not open for writing");
        }
        const text = Sk.ffi.remapToJs(dataPy);
        buffer = buffer.slice(0, pos) + text + buffer.slice(pos + text.length);
        pos += text.length;
        vfs.set(name, buffer);
        return new Sk.builtin.int_(text.length);
      }),

      close: new Sk.builtin.func(() => {
        closed = true;
        return Sk.builtin.none.none$;
      }),

      __enter__: new Sk.builtin.func(() => fileObj),
      __exit__: new Sk.builtin.func(() => {
        closed = true;
        return Sk.builtin.none.none$;
      }),
    };

    // Expose JS methods as Python attributes via a Skulpt object wrapper
    const pyFile = Sk.misceval.callsimArray(Sk.builtin.object);
    Object.assign(pyFile, fileObj);
    pyFile.tp$getattr = function (pyName) {
      const key = Sk.ffi.remapToJs(pyName);
      if (Object.prototype.hasOwnProperty.call(fileObj, key)) {
        return fileObj[key];
      }
      return Sk.builtin.object.prototype.tp$getattr.call(this, pyName);
    };
    return pyFile;
  }

  // Run program
  this.runPython = function(prog) {
    if (typeof self.hardInterrupt != 'undefined') {
      delete self.hardInterrupt;
    }
    if (self.running == true) {
      return;
    }
    self.running = true;

    var myPromise = Sk.misceval.asyncToPromise(
      function() {
        return Sk.importMainWithBody("<stdin>", false, prog, true);
      },
      {
        '*': self.interruptHandler
      }
    );
    var resetExecStart = setInterval(function(){Sk.execStart = Date();}, 2000);
    myPromise.then(
      function(mod) {
        self.running = false;
        clearInterval(resetExecStart);
        simPanel.setRunIcon('run');
      },
      function(err) {
        self.running = false;
        if (err.nativeError == 'aborted execution') {
          console.log(err.toString());
        } else {
          simPanel.consoleWriteErrors(err.toString());
        }
        clearInterval(resetExecStart);
        simPanel.setRunIcon('run');
      }
    );
  };

  // InterruptHandler
  this.interruptHandler = function (susp) {
    if (self.hardInterrupt === true) {
      delete self.hardInterrupt;
      throw new Sk.builtin.ExternalError('aborted execution');
    } else {
      return null;
    }
  };

  // Write to stdout
  this.outf = function (text) {
    simPanel.consoleWrite(text);
  };

  // Files preloader
  this.preload = function () {
    function fetchPreload(key, url){
      fetch(url)
        .then(function(r){
          return r.text();
        })
        .then(function(r){
          self.preloadedLibs[key] = r;
        });
    }

    for (key in self.externalLibs) {
      if (self.externalLibs[key] === false) {
        self.preloadedLibs[key] = '';
      } else {
        fetchPreload(key, self.externalLibs[key]);
      }
    }
  };

  // File loader
  this.builtinRead = function (filename) {
    let searchModule = filename;
    if (searchModule.startsWith('./')) {
      searchModule = searchModule.substring(2);
    }
    if (filesManager.files[searchModule] !== undefined) {
      return filesManager.files[searchModule];
    }

    if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][filename] === undefined) {
      if (filename in self.preloadedLibs) {
        return self.preloadedLibs[filename];
      } else if (filename in self.externalLibs) {
        return Sk.misceval.promiseToSuspension(
          fetch(externalLibs[filename])
            .then(r => r.text())
        );
      } else {
        throw "File not found: '" + filename + "'";
      }
    }
    return Sk.builtinFiles["files"][filename];
  };
}

// Init class
skulpt.init();
