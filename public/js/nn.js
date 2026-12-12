function Layer_Log(i, o) {
  var self = this;
  self.i = i; // number of inputs
  self.o = o; // number of outputs (neurons)
  self.af = 'log'; // activation function
  self.bias = Array(o).fill(0);
  self.weights = Array(o * i).fill(0);
  self.outputs = Array(o).fill(0); // output cache
  self.deltas = Array(o).fill(0); // for backpropagation

  const limit = 1 / Math.sqrt(o);
  for (let y = 0; y < o; y++) {
    let row_offset = y * i;
    self.bias[y] = 0;
    for (let x = 0; x < i; x++) {
      self.weights[row_offset + x] = Math.random() * (2 * limit) - limit;
    }
  }

  this.calc_delta_for_output_layer = function(truths) {
    for (let y = 0; y < self.o; y++) {
      self.deltas[y] = (self.outputs[y] - truths[y]) * self.outputs[y] * (1 - self.outputs[y]);
    }
  }

  this.calc_delta_for_hidden_layer = function(next_layer) {
    for (let y = 0; y < self.o; y++) {
      let td = 0;
      for (let k = 0; k < next_layer.o; k++) {
        td += next_layer.weights[k * self.o + y] * next_layer.deltas[k];
      }
      self.deltas[y] = td * self.outputs[y] * (1 - self.outputs[y]);
    }
  }

  this.update_weights = function(inputs, learning_rate) {
    for (let y = 0; y < self.o; y++) {
      let row_offset = y * self.i;
      for (let x = 0; x < self.i; x++) {
        self.weights[row_offset + x] -= learning_rate * self.deltas[y] * inputs[x];
      }
      self.bias[y] -= learning_rate * self.deltas[y];
    }
  }

  this.forward = function(inputs) {
    for (let y = 0; y < self.o; y++) {
      let row_offset = y * self.i;
      let net = self.bias[y];
      for (let x = 0; x < self.i; x++) {
        net += inputs[x] * self.weights[row_offset + x];
      }
      self.outputs[y] = 1 / (1 + Math.exp(-net)); // sigmoid activation
    }
    return self.outputs;
  }
}

function Network(i, o) {
  this.init = function(layers_config) {
    this.layers = [];
    for (let i = 1; i < layers_config.length; i++) {
      let in_features = layers_config[i - 1].nodes;
      let out_features = layers_config[i].nodes;
      let af = layers_config[i].af;
      if (af === 'log') {
        this.layers.push(new Layer_Log(in_features, out_features));
      }
    }
  }

  this.set_model = function(model) {
    this.layers = [];
    for (let i = 0; i < model.length; i++) {
      let in_features = model[i].weight.length / model[i].bias.length;
      let out_features = model[i].bias.length;
      let af = model[i].af;
      if (af === 'log') {
        let layer = new Layer_Log(in_features, out_features);
        layer.bias = model[i].bias;
        layer.weights = model[i].weight;
        this.layers.push(layer);
      }
    }
  }

  this.set_model_from_json = function(json_str) {
    let model = JSON.parse(json_str);
    this.set_model(model);
  }

  this.forward = function(data) {
    for (let i = 0; i < this.layers.length; i++) {
      data = this.layers[i].forward(data);
    }
    return data;
  }

  this.update_delta = function(truths) {
    // output layers first
    this.layers[this.layers.length - 1].calc_delta_for_output_layer(truths);

    // hidden layers
    for (let i = this.layers.length - 2; i >= 0; i--) {
      this.layers[i].calc_delta_for_hidden_layer(this.layers[i + 1]);
    }
  }

  this.update_weights = function(data, learning_rate) {
    for (let i = 0; i < this.layers.length; i++) {
      if (i == 0) {
        this.layers[i].update_weights(data, learning_rate);
      } else {
        this.layers[i].update_weights(this.layers[i - 1].outputs, learning_rate);
      }
    }
  }

  this.back_propagate = function(data, truths, learning_rate) {
    this.update_delta(truths);
    this.update_weights(data, learning_rate);
  }

  this.train_once = function(data, learning_rate) {
    for (let d of data) {
      this.forward(d[0]); // cache the output
      this.back_propagate(d[0], d[1], learning_rate);
    }
  }

  this.train = function(data, epoch, learning_rate) {
    for (let i = 0; i < epoch; i++) {
      this.train_once(data, learning_rate);
    }
  }
}

function largest_class(values) {
  let largest = 0;
  let largest_v = values[0];
  for (let i = 1; i < values.length; i++) {
    if (values[i] > largest_v) {
      largest_v = values[i];
      largest = i;
    }
  }
  return [largest, largest_v];
}

function validate(net, data, min_confidence=0.8) {
  let correct = 0;
  let wrong = 0;
  for (let d of data) {
    let prediction = net.forward(d[0]);
    let actual = largest_class(d[1]);
    let predicted = largest_class(prediction);
    if (actual[0] === predicted[0]) {
      if (predicted[1] < min_confidence) {
        // console.log('Low confidence. file:', d[2], 'confidence:', Math.round(predicted[1] * 100) / 100);
        wrong += 1;
        continue;
      }
      correct += 1;
    } else {
      wrong += 1;
      // console.log('Wrong. file:', d[2], 'actual:', actual[0], 'prediction:', prediction);
    }
  }
  console.log('Correct:', correct, 'Wrong:', wrong, 'Percentage', Math.round(correct * 100 / (correct + wrong) * 10) / 10);
}

// let net = new Network();
// net.set_model(model);
// validate(net, validation, 0.8);