import simPython, time

# Needed to prevent loops from locking up the javascript thread
SENSOR_DELAY = 0.001

class GPSSensor:
  _DRIVER_NAME = 'virtual-gps'

  def __init__(self, address=None):
    self.sensor = simPython.GPSSensor(address)

  @property
  def position(self):
    time.sleep(SENSOR_DELAY)
    pos = self.sensor.position()
    return (pos[0], pos[2], pos[1])

  @property
  def x(self):
    return self.position[0]

  @property
  def y(self):
    return self.position[1]

  @property
  def altitude(self):
    return self.position[2]

class ObjectTracker:
  _DRIVER_NAME = 'virtual-objecttracker'

  def __init__(self,address=None):
    self.sensor = simPython.ObjectTracker(address)

  def position(self,name):
    time.sleep(SENSOR_DELAY)
    pos = self.sensor.position(name)
    if not pos is None:
      return (pos[0],pos[2],pos[1])
    return None

  def velocity(self,name):
    time.sleep(SENSOR_DELAY)
    vel = self.sensor.velocity(name)
    if not vel is None:
      return (vel[0],vel[2],vel[1])
    return None

  def x(self,name):
    pos =  self.position(name)
    if pos is None:
      return None
    return pos[0]

  def y(self,name):
    pos = self.position(name)
    if pos is None:
      return None
    return pos[1]

  def altitude(self,name):
    pos = self.position(name)
    if pos is None:
      return None
    return pos[2]

  def vx(self,name):
    vel = self.velocity(name)
    if vel is None:
      return None
    return vel[0]

  def vy(self,name):
    vel = self.velocity(name)
    if vel is None:
      return None
    return vel[1]

  def valtitude(self,name):
    vel = self.velocity(name)
    if vel is None:
      return None
    return vel[2]

class Pen:
  _DRIVER_NAME = 'virtual-pen'

  def __init__(self, address=None):
    self.pen = simPython.Pen(address)

  def down(self):
    self.pen.down()

  def up(self):
    self.pen.up()

  def isDown(self):
    return self.pen.isDown()

  def setColor(self, r=0.5, g=0.5, b=0.5):
    """
    Set the color of the current pen trace.  rgb values should be in the
    range [0,1].  If called after pen down(), the trace will change color
    starting at the position where setColor() was called.
    """
    for channel_val, c_name in [(r, 'red'), (g, 'green'), (b, 'blue')]:
      if channel_val < 0.0 or channel_val > 1.0:
        raise ValueError('{} color channel must be in range [0,1]', c_name)
      self.pen.setColor(r, g, b)

  def setWidth(self, width=1.0):
    if width < 0:
        raise ValueError('pen width must be >= 0')
    self.pen.setWidth( width )

class Radio:
  _DRIVER_NAME = 'virtual-radio'

  def __init__(self, address=None):
    self.radio = simPython.Radio()

  def send(self, dest, mailbox, value):
    time.sleep(SENSOR_DELAY)
    return self.radio.send(dest, mailbox, value)

  def available(self, mailbox):
    time.sleep(SENSOR_DELAY)
    return self.radio.available(mailbox)

  def read(self, mailbox):
    time.sleep(SENSOR_DELAY)
    return self.radio.read(mailbox)

  def empty(self, mailbox=None):
    time.sleep(SENSOR_DELAY)
    return self.radio.empty(mailbox)

class CameraSensor:
  _DRIVER_NAME = 'virtual-camera'

  def __init__(self, address=None):
    self.sensor = simPython.CameraSensor(address)

  def capture_image(self):
    time.sleep(SENSOR_DELAY)
    self.sensor.captureImage()

  def get_rgb(self):
    return self.sensor.getRGB()

  def get_hsv(self):
    return self.sensor.getHSV()

  def get_yuv(self):
    return self.sensor.getYUV()

  def get_gray(self):
    return self.sensor.getGray()

  def find_blobs(self, thresholds, pixels_threshold=10):
    return self.sensor.findBlobs(thresholds, pixels_threshold)

class LidarSensor:
  _DRIVER_NAME = 'virtual-lidar'

  def __init__(self, address=None):
    self.sensor = simPython.LidarSensor(address)

  def get_distances(self):
    time.sleep(SENSOR_DELAY)
    return self.sensor.distances()

# Machine vision functions
mv = simPython.MachineVision()

def mv_find_blobs_3(img, thresholds, pixels_threshold=10):
  return mv.findBlobs3(img, thresholds, pixels_threshold)

def mv_find_blobs_BW(img, pixels_threshold=10):
  return mv.findBlobsBW(img, pixels_threshold)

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
