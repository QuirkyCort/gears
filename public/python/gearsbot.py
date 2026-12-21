import simPython, time


# System functions
sys = simPython.System()

def sys_reset():
  sys.reset_simulator()

def write_to_json_file(filename, data, pretty):
  sys.write_to_json_file(filename, data, pretty)

def write_to_binary_file(filename, data):
  sys.write_to_binary_file(filename, data)


# Machine vision functions
mv = simPython.MachineVision()

def mv_find_blobs_1(img, thresholds, pixels_threshold=10):
  return mv.findBlobs1(img, thresholds, pixels_threshold)

def mv_find_blobs_3(img, thresholds, pixels_threshold=10):
  return mv.findBlobs3(img, thresholds, pixels_threshold)
  
def mv_threshold3(img, thresholds):
  return mv.threshold3(img, thresholds)

def mv_extract_channel(img, channel):
  return mv.extractChannel(img, channel)

def mv_crop(img, x, y, width, height):
  return mv.crop(img, x, y, width, height)

def mv_scale(img, outW, outH, method='nearest'):
  return mv.scale(img, outW, outH, method)

def mv_img2bin(img, type):
  return mv.img2bin(img, type)

def mv_flatten(img):
  return mv.flatten(img)

def mv_normalize(img, inMin, inMax, outMin, outMax):
  return mv.normalize(img, inMin, inMax, outMin, outMax)

def mv_gaussian_blur(img, kernel_size):
  return mv.gaussianBlur(img, kernel_size)
