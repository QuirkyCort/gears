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

const validation = [[[4.9, 3.0, 1.4, 0.2], [1, 0, 0]], [[4.7, 3.2, 1.3, 0.2], [1, 0, 0]], [[5.0, 3.4, 1.5, 0.2], [1, 0, 0]], [[5.4, 3.7, 1.5, 0.2], [1, 0, 0]], [[4.8, 3.0, 1.4, 0.1], [1, 0, 0]], [[5.7, 4.4, 1.5, 0.4], [1, 0, 0]], [[5.1, 3.5, 1.4, 0.3], [1, 0, 0]], [[5.7, 3.8, 1.7, 0.3], [1, 0, 0]], [[4.6, 3.6, 1.0, 0.2], [1, 0, 0]], [[5.5, 3.5, 1.3, 0.2], [1, 0, 0]], [[5.0, 3.5, 1.3, 0.3], [1, 0, 0]], [[4.5, 2.3, 1.3, 0.3], [1, 0, 0]], [[5.1, 3.8, 1.9, 0.4], [1, 0, 0]], [[4.8, 3.0, 1.4, 0.3], [1, 0, 0]], [[5.1, 3.8, 1.6, 0.2], [1, 0, 0]], [[5.3, 3.7, 1.5, 0.2], [1, 0, 0]], [[6.9, 3.1, 4.9, 1.5], [0, 1, 0]], [[5.5, 2.3, 4.0, 1.3], [0, 1, 0]], [[6.6, 2.9, 4.6, 1.3], [0, 1, 0]], [[6.0, 2.2, 4.0, 1.0], [0, 1, 0]], [[5.8, 2.7, 4.1, 1.0], [0, 1, 0]], [[6.1, 2.8, 4.7, 1.2], [0, 1, 0]], [[6.4, 2.9, 4.3, 1.3], [0, 1, 0]], [[5.7, 2.6, 3.5, 1.0], [0, 1, 0]], [[5.5, 2.4, 3.8, 1.1], [0, 1, 0]], [[5.8, 2.7, 3.9, 1.2], [0, 1, 0]], [[6.0, 3.4, 4.5, 1.6], [0, 1, 0]], [[5.5, 2.6, 4.4, 1.2], [0, 1, 0]], [[5.8, 2.6, 4.0, 1.2], [0, 1, 0]], [[5.0, 2.3, 3.3, 1.0], [0, 1, 0]], [[5.6, 2.7, 4.2, 1.3], [0, 1, 0]], [[5.7, 3.0, 4.2, 1.2], [0, 1, 0]], [[5.7, 2.9, 4.2, 1.3], [0, 1, 0]], [[5.8, 2.7, 5.1, 1.9], [0, 0, 1]], [[6.5, 3.0, 5.5, 1.8], [0, 0, 1]], [[7.7, 3.8, 6.7, 2.2], [0, 0, 1]], [[7.7, 2.6, 6.9, 2.3], [0, 0, 1]], [[6.0, 2.2, 5.0, 1.5], [0, 0, 1]], [[5.6, 2.8, 4.9, 2.0], [0, 0, 1]], [[6.2, 2.8, 4.8, 1.8], [0, 0, 1]], [[6.3, 3.4, 5.6, 2.4], [0, 0, 1]], [[6.7, 3.0, 5.2, 2.3], [0, 0, 1]], [[5.9, 3.0, 5.1, 1.8], [0, 0, 1]]];
const model = [{"af": "log", "bias": [0.12718666347578284, 0.8978889980189785, -0.22561674546910815, 2.473263786080074, 0.1799627858331462, 1.4296514031391696, -0.4163180952777468, -1.2934986618997324, 0.21274200457929676, -2.4145605373453587, 0.013139400473563264, 0.43803708586167395, 0.2619947520234418, 0.24830247927480398, 0.26081442937205845, -1.1838107572779015], "weight": [-0.096143569448699, -0.15925555322294427, -0.16499564053683158, -0.09161543613463366, 0.661815859354759, 0.9601480763494356, -1.1769842362457759, -1.9190324490233126, -0.47247401395023586, -1.1306296745417292, 2.186563337070719, 0.9140505146588931, 2.0511021361774597, 2.5519769439962374, -3.1722888010495844, -5.143979648658118, 0.24738296126853754, 1.1928281950357842, -1.8292031054339035, -0.7838811021800468, 1.3174976335392101, 1.7314780268298773, -2.221269248678212, -3.010181505815539, -0.29665487244653144, 0.3488754883549665, 0.32027915894706455, 0.831262147670788, -1.2082273396519994, -1.450043658213501, 1.9862041070076542, 2.580819617301162, 0.3621617825021827, 1.5936343648090934, -2.3026963556200535, -1.260631172932336, -2.070964285640119, -2.5016317973100852, 3.1653637269243706, 5.074084442126335, -0.11370247707079865, -0.05147206027172814, -0.2757801234917997, 0.004440626523189115, 0.35372402960987526, -0.05978337577088774, -0.5341702630416535, -0.8174396558961148, 0.3388946571603329, 1.4756483570295065, -2.2885532882089015, -0.8504963940538248, 0.3012456283584684, -0.4522068475770787, -0.2750246302237631, -0.6246956005429768, 0.23400844060594964, -0.04457180917121926, -0.34264231341690377, -0.7895698237457464, -1.107394152536264, -0.9551824608720832, 1.6298587938423885, 2.347148106803585]}, {"af": "log", "bias": [-0.9467141543704757, -0.32918330706819693, -0.5884273695401377], "weight": [0.545506498816062, -0.07128259035767052, -2.3727992521791403, 0.1453875450502682, 0.9734488119011089, 0.4056675563158279, -1.1746880779996136, -1.1902824484241628, 2.705631278503022, -1.2084471481614107, 0.5634558780110634, -0.017517220389445934, 2.310029991984077, -0.6398773156567074, -0.4166665789690381, -0.7881666643957579, 0.5158939631789478, 0.688201707146269, 2.7367213444829823, 3.406538513089568, -2.4769620365616207, 1.4427075907899536, -1.0175344810682498, -1.9469896327658613, -3.888432073948376, -3.087056223532968, 0.22641247254528685, 0.3223264350434863, -3.277928147873596, 0.32819523953857616, 0.18674013313819546, -1.4750092590306048, -0.3856668280115505, -1.8326865252537463, -0.11944320355689578, -3.188396672308872, -0.6861817265544096, -2.671279826172172, 0.7405078842048548, 1.343682967846447, -1.6947276849718704, 3.2907998486713947, -0.1254760557421507, -1.2850237745214705, -0.9395192355074258, -0.8659796656468188, -1.0411520453696845, 1.433818790244085]}];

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

let net = new Network();
net.set_model(model);
validate(net, validation, 0.8);