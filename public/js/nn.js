function Layer_Log(i, o) {
  var self = this;
  self.i = i // number of inputs
  self.o = o // number of outputs (neurons)
  self.bias = Array(o).fill(0)
  self.weights = Array(o * i).fill(0)
  self.outputs = Array(o).fill(0) // output cache
  self.deltas = Array(o).fill(0) // for backpropagation

  const limit = 1 / Math.sqrt(o)
  for (let y = 0; y < o; y++) {
    let row_offset = y * i
    self.bias[y] = 0
    for (let x = 0; x < i; x++) {
      self.weights[row_offset + x] = Math.random() * (2 * limit) - limit
    }
  }

  this.calc_delta_for_output_layer = function(truths) {
    for (let y = 0; y < self.o; y++) {
      self.deltas[y] = (self.outputs[y] - truths[y]) * self.outputs[y] * (1 - self.outputs[y])
    }
  }

  this.calc_delta_for_hidden_layer = function(next_layer) {
    for (let y = 0; y < self.o; y++) {
      let td = 0
      for (let k = 0; k < next_layer.o; k++) {
        td += next_layer.weights[k * self.o + y] * next_layer.deltas[k]
      }
      self.deltas[y] = td * self.outputs[y] * (1 - self.outputs[y])
    }
  }

  this.update_weights = function(inputs, learning_rate) {
    for (let y = 0; y < self.o; y++) {
      let row_offset = y * self.i
      for (let x = 0; x < self.i; x++) {
        self.weights[row_offset + x] -= learning_rate * self.deltas[y] * inputs[x]
      }
      self.bias[y] -= learning_rate * self.deltas[y]
    }
  }

  this.forward = function(inputs) {
    for (let y = 0; y < self.o; y++) {
      let row_offset = y * self.i
      let net = self.bias[y]
      for (let x = 0; x < self.i; x++) {
        net += inputs[x] * self.weights[row_offset + x]
      }
      self.outputs[y] = 1 / (1 + Math.exp(-net)) // sigmoid activation
    }
    return self.outputs
  }
}
