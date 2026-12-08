const NodeCache = require("node-cache");

const doctorCache = new NodeCache({ stdTTL: 60 });
const DOCTOR_LIST_CACHE_KEY = "doctor-list";

module.exports = { doctorCache, DOCTOR_LIST_CACHE_KEY };
