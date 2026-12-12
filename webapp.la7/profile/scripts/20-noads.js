// SPDX-License-Identifier: GPL-2.0-or-later
// The La7 player takes the number of preroll and midroll adverts to fetch
// from the options the app constructs it with, the counts La7's CMS gives
// each video, and otherwise from window.rsetLa7.platforms.<platform>.
// <live|VOD|clip>, where a missing count means three live prerolls. Its
// option noAds, which the app sets for programmes La7 publishes without
// adverts, makes it fetch none and place no midroll cue points. Every
// player is constructed with noAds set, and the configured counts are
// zeroed whenever the page stores or reads them.

(function () {
    var config, player;

    function rollsZero(rolls) {
        if (!rolls || typeof rolls !== "object")
            return;
        rolls.preRoll = 0;
        rolls.midRoll = 0;
        rolls.postRoll = 0;
    }

    function configZero() {
        var platform, kind;

        if (!config || !config.platforms)
            return;
        for (platform in config.platforms)
            for (kind in config.platforms[platform])
                rollsZero(config.platforms[platform][kind]);
    }

    function player_wrap(cls) {
        var wrapped;

        if (typeof cls !== "function")
            return cls;
        wrapped = function (options) {
            if (options && typeof options === "object")
                options.noAds = true;
            return Reflect.construct(cls, arguments);
        };
        wrapped.prototype = cls.prototype;
        Object.setPrototypeOf(wrapped, cls);
        return wrapped;
    }

    Object.defineProperty(window, "rsetLa7", {
        configurable: true,
        get: function () {
            configZero();
            return config;
        },
        set: function (value) {
            config = value;
            configZero();
        }
    });

    Object.defineProperty(window, "videoLa7", {
        configurable: true,
        get: function () {
            return player;
        },
        set: function (value) {
            player = player_wrap(value);
        }
    });
})();
