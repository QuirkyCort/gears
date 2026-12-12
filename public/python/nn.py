import simPython

class Network:
    def __init__(self, address=None):
        self.net = simPython.NN()

    def set_model(self, model):
        self.net.set_model(model)

    def load_model_from_file(self, filename):
        f = open(filename, 'r')
        model = f.read()
        f.close()
        self.net.set_model_from_json(model)
    
    def forward(self, input):
        return self.net.forward(input)

    def largest_class(self, input):
        return self.net.largest_class(input)