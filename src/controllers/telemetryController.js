const Device = require('../models/Device');
const Measurement = require('../models/Measurement');
const Alert = require('../models/Alert');
const { THRESHOLDS } = require('../utils/constants');

exports.recordTelemetry = async (req, res) => {
  const { macAddress, temperature, humidity, lightLevel, soundLevel } = req.body;

  try {
    // 1. Знайти пристрій
    const deviceResult = await Device.getByMac(macAddress);
    if (!deviceResult.success) {
      return res.status(404).json({ error: 'Device not found' });
    }
    const deviceId = deviceResult.data.id;

    // 2. Оновити last_seen
    await Device.updateLastSeen(deviceId);

    // 3. Записати вимірювання
    const measurementResult = await Measurement.create(deviceId, temperature, humidity, lightLevel, soundLevel);
    if (!measurementResult.success) {
      return res.status(500).json({ error: measurementResult.error });
    }

    // 4. Перевірити пороги та створити алерти
    if (temperature < THRESHOLDS.TEMP_MIN) {
      await Alert.create(
        deviceId,
        'TEMPERATURE',
        `⚠️ Температура занадто низька: ${temperature}°C (мін: ${THRESHOLDS.TEMP_MIN}°C)`
      );
    }
    if (temperature > THRESHOLDS.TEMP_MAX) {
      await Alert.create(
        deviceId,
        'TEMPERATURE',
        `⚠️ Температура занадто висока: ${temperature}°C (макс: ${THRESHOLDS.TEMP_MAX}°C)`
      );
    }
    if (humidity < THRESHOLDS.HUMIDITY_MIN) {
      await Alert.create(
        deviceId,
        'HUMIDITY',
        `⚠️ Вологість занадто низька: ${humidity}% (мін: ${THRESHOLDS.HUMIDITY_MIN}%)`
      );
    }
    if (humidity > THRESHOLDS.HUMIDITY_MAX) {
      await Alert.create(
        deviceId,
        'HUMIDITY',
        `⚠️ Вологість занадто висока: ${humidity}% (макс: ${THRESHOLDS.HUMIDITY_MAX}%)`
      );
    }
    if (soundLevel > THRESHOLDS.SOUND_MAX) {
      await Alert.create(
        deviceId,
        'SOUND',
        `⚠️ Рівень шуму критичний: ${soundLevel}dB (макс: ${THRESHOLDS.SOUND_MAX}dB)`
      );
    }
    if (lightLevel < THRESHOLDS.LIGHT_MIN) {
      await Alert.create(
        deviceId,
        'LIGHT',
        `⚠️ Рівень освітлення низький: ${lightLevel} lux (мін: ${THRESHOLDS.LIGHT_MIN} lux)`
      );
    }

    console.log(`📡 Data received from ${macAddress}: Temp=${temperature}°C, Humidity=${humidity}%`);
    res.status(201).json({ status: 'success', data: measurementResult.data });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getHistory = async (req, res) => {
  const { deviceId } = req.params;
  const { limit = 100, offset = 0 } = req.query;
  const result = await Measurement.getByDeviceId(deviceId, limit, offset);
  
  if (!result.success) {
    return res.status(500).json({ error: result.error });
  }
  res.json(result.data);
};

exports.getRoomTelemetry = async (req, res) => {
  const { roomId } = req.params;
  const result = await Measurement.getLatestByRoom(roomId);
  
  if (!result.success) {
    return res.status(500).json({ error: result.error });
  }
  res.json(result.data);
};
