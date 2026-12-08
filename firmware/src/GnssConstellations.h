#pragma once

#include <Arduino.h>
#include <stdlib.h>
#include <string.h>

// NMEA GSV receiver-side satellite visibility tracker for u-blox M10.
// Counts satellites in view, not satellites used in the navigation solution.
class GnssConstellationTracker {
public:
  enum System : uint8_t {
    GPS = 0,
    GLONASS,
    GALILEO,
    BEIDOU,
    QZSS,
    SBAS,
    NAVIC,
    UNKNOWN
  };

  struct Satellite {
    uint16_t svid = 0;
    System system = UNKNOWN;
    int16_t elevationDeg = -1;
    int16_t azimuthDeg = -1;
    uint8_t cn0DbHz = 0;
    uint32_t lastSeenMs = 0;
    bool valid = false;
  };

  static constexpr uint8_t MAX_SATELLITES = 96;
  static constexpr uint32_t FRESH_MS = 6000;

  void encode(char value, uint32_t nowMs) {
    if (value == '\r') return;
    if (value == '\n') {
      line_[length_] = '\0';
      parseLine(nowMs);
      length_ = 0;
      return;
    }
    if (length_ < sizeof(line_) - 1) {
      line_[length_++] = value;
    } else {
      // A malformed or unexpectedly long sentence is discarded as a whole.
      length_ = 0;
      line_[length_++] = value;
    }
  }

  uint8_t count(System system, uint32_t nowMs) const {
    uint8_t result = 0;
    for (uint8_t i = 0; i < MAX_SATELLITES; ++i) {
      const Satellite &sat = satellites_[i];
      if (isFresh(sat, nowMs) && sat.system == system) ++result;
    }
    return result;
  }

  uint8_t totalCount(uint32_t nowMs) const {
    uint8_t result = 0;
    for (uint8_t i = 0; i < MAX_SATELLITES; ++i) {
      if (isFresh(satellites_[i], nowMs)) ++result;
    }
    return result;
  }

  bool getFreshSatellite(uint8_t wantedIndex, uint32_t nowMs, Satellite &out) const {
    uint8_t current = 0;
    for (uint8_t i = 0; i < MAX_SATELLITES; ++i) {
      const Satellite &sat = satellites_[i];
      if (!isFresh(sat, nowMs)) continue;
      if (current++ == wantedIndex) {
        out = sat;
        return true;
      }
    }
    return false;
  }

  uint32_t lastGsvMs() const { return lastGsvMs_; }
  uint32_t checksumErrors() const { return checksumErrors_; }

  static const char *systemKey(System system) {
    switch (system) {
      case GPS: return "gps";
      case GLONASS: return "glonass";
      case GALILEO: return "galileo";
      case BEIDOU: return "beidou";
      case QZSS: return "qzss";
      case SBAS: return "sbas";
      case NAVIC: return "navic";
      default: return "unknown";
    }
  }

  static const char *systemLabel(System system) {
    switch (system) {
      case GPS: return "GPS";
      case GLONASS: return "GLONASS";
      case GALILEO: return "GALILEO";
      case BEIDOU: return "BEIDOU";
      case QZSS: return "QZSS";
      case SBAS: return "SBAS";
      case NAVIC: return "NAVIC";
      default: return "UNKNOWN";
    }
  }

private:
  // Leave room for receiver-specific NMEA 4.11 GSV signal-ID extensions.
  char line_[192] = {};
  uint8_t length_ = 0;
  Satellite satellites_[MAX_SATELLITES] = {};
  uint32_t lastGsvMs_ = 0;
  uint32_t checksumErrors_ = 0;

  static bool isFresh(const Satellite &sat, uint32_t nowMs) {
    return sat.valid && (uint32_t)(nowMs - sat.lastSeenMs) <= FRESH_MS;
  }

  static int parseNumber(const char *value, int fallback = 0) {
    if (!value || !value[0]) return fallback;
    char *end = nullptr;
    long parsed = strtol(value, &end, 10);
    if (end == value) return fallback;
    return (int)parsed;
  }

  static System classify(const char *talker, uint16_t svid) {
    if (!talker) return UNKNOWN;
    if (strcmp(talker, "GL") == 0) return GLONASS;
    if (strcmp(talker, "GA") == 0) return GALILEO;
    if (strcmp(talker, "GB") == 0 || strcmp(talker, "BD") == 0) return BEIDOU;
    if (strcmp(talker, "GQ") == 0) return QZSS;
    if (strcmp(talker, "GI") == 0) return NAVIC;
    if (strcmp(talker, "GP") == 0) {
      return (svid >= 120 && svid <= 158) || (svid >= 33 && svid <= 64) ? SBAS : GPS;
    }
    if (strcmp(talker, "GN") == 0) {
      // NMEA 4.11 mixed-talker SVID ranges. Constellation-specific talkers
      // take precedence whenever the receiver emits them.
      if (svid >= 193 && svid <= 202) return QZSS;
      if (svid >= 65 && svid <= 96) return GLONASS;
      if ((svid >= 120 && svid <= 158) || (svid >= 33 && svid <= 64)) return SBAS;
      if ((svid >= 201 && svid <= 237) || (svid >= 401 && svid <= 437)) return BEIDOU;
      if (svid >= 301 && svid <= 336) return GALILEO;
      if (svid >= 1 && svid <= 32) return GPS;
    }
    return UNKNOWN;
  }

  void store(System system, uint16_t svid, int elevation, int azimuth, int cn0, uint32_t nowMs) {
    if (system == UNKNOWN || svid == 0) return;
    Satellite *target = nullptr;
    Satellite *oldest = &satellites_[0];
    for (uint8_t i = 0; i < MAX_SATELLITES; ++i) {
      Satellite &sat = satellites_[i];
      if (sat.valid && sat.system == system && sat.svid == svid) {
        target = &sat;
        break;
      }
      if (!sat.valid || (uint32_t)(nowMs - sat.lastSeenMs) > FRESH_MS) {
        if (!target) oldest = &sat;
      } else if (sat.lastSeenMs < oldest->lastSeenMs) {
        oldest = &sat;
      }
    }
    if (!target) target = oldest;
    target->svid = svid;
    target->system = system;
    target->elevationDeg = elevation >= 0 && elevation <= 90 ? elevation : -1;
    target->azimuthDeg = azimuth >= 0 && azimuth <= 359 ? azimuth : -1;
    target->cn0DbHz = cn0 >= 0 && cn0 <= 99 ? (uint8_t)cn0 : 0;
    target->lastSeenMs = nowMs;
    target->valid = true;
  }

  void parseLine(uint32_t nowMs) {
    if (length_ < 7 || line_[0] != '$') return;
    char work[sizeof(line_)];
    memcpy(work, line_, length_ + 1);

    char *star = strchr(work, '*');
    if (star) {
      if (!star[1] || !star[2]) return;
      uint8_t checksum = 0;
      for (char *p = work + 1; p < star; ++p) checksum ^= (uint8_t)*p;
      char hex[3] = {star[1], star[2], '\0'};
      if ((uint8_t)strtoul(hex, nullptr, 16) != checksum) {
        ++checksumErrors_;
        return;
      }
      *star = '\0';
    }

    char *fields[40] = {};
    uint8_t fieldCount = 1;
    fields[0] = work + 1;
    for (char *p = work + 1; *p && fieldCount < 40; ++p) {
      if (*p == ',') {
        *p = '\0';
        fields[fieldCount++] = p + 1;
      }
    }
    if (strlen(fields[0]) < 5 || strcmp(fields[0] + 2, "GSV") != 0) return;

    char talker[3] = {fields[0][0], fields[0][1], '\0'};
    lastGsvMs_ = nowMs;
    // u-blox emits separate GSV sets per constellation talker ID and signal ID.
    // Merge signal sets by (system, SVID) so a satellite is counted only once.
    // GSV fields 4..7, 8..11, ... are SVID/elevation/azimuth/CN0.
    // The final optional signal-ID field is naturally ignored.
    for (uint8_t i = 4; i + 3 < fieldCount; i = (uint8_t)(i + 4)) {
      const int svid = parseNumber(fields[i], 0);
      if (svid <= 0 || svid > 999) continue;
      const int elevation = parseNumber(fields[i + 1], -1);
      const int azimuth = parseNumber(fields[i + 2], -1);
      const int cn0 = parseNumber(fields[i + 3], 0);
      store(classify(talker, (uint16_t)svid), (uint16_t)svid,
            elevation, azimuth, cn0, nowMs);
    }
  }
};
