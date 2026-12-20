import convert from "convert";
import { Temporal } from "temporal-polyfill";

const MONTH_FULL_NAMES =
{
    M01: "January",
    M02: "February",
    M03: "March",
    M04: "April",
    M05: "May",
    M06: "June",
    M07: "July",
    M08: "August",
    M09: "September",
    M10: "October",
    M11: "November",
    M12: "December"
};

const getEpochMilliseconds = () => Temporal.Now.instant().epochMilliseconds;

const getInstant = (inputTime) => Temporal.Instant.fromEpochMilliseconds(inputTime["epoch"] || getEpochMilliseconds());

const getZonedDateTime = (inputTime, instant) => instant.toZonedDateTimeISO(inputTime["timezone"] || Temporal.Now.timeZoneId());

const formatDateTime = (dateTime, outputFormat) =>
{
    if (!outputFormat)
    {
        if (dateTime instanceof Temporal.PlainDateTime)
            return dateTime.toString();

        if (dateTime.offset === "+00:00")
            return dateTime.toInstant().toString();

        return dateTime.toString({ timeZoneName: "never" });
    }

    const timestampPatterns =
    {
        YYYY: dateTime.year.toString(),
        YY: dateTime.year.toString().substring(2),
        MMMM: MONTH_FULL_NAMES[dateTime["monthCode"]],
        MMM: MONTH_FULL_NAMES[dateTime["monthCode"]].substring(0, 3),
        MM: dateTime.month.toString().padStart(2, "0"),
        M: dateTime.month.toString(),
        DD: dateTime.day.toString().padStart(2, "0"),
        D: dateTime.day.toString(),
        HH: dateTime.hour.toString().padStart(2, "0"),
        H: dateTime.hour.toString(),
        mm: dateTime.minute.toString().padStart(2, "0"),
        ss: dateTime.second.toString().padStart(2, "0"),
        Z: ""
    };

    if (!(dateTime instanceof Temporal.PlainDateTime))
    {
        timestampPatterns["Z"] = "Z";

        if (dateTime.offset !== "+00:00")
            timestampPatterns["Z"] = dateTime.offset;
    }

    return outputFormat.replace(new RegExp(Object.keys(timestampPatterns).join("|"), "g"), (timestampPattern) => timestampPatterns[timestampPattern]);
};

const getTimestampFromEpoch = (inputTime, outputFormat) =>
{
    const instant = getInstant(inputTime);

    const zonedDateTime = getZonedDateTime(inputTime, instant);

    return formatDateTime(zonedDateTime, outputFormat);
};

export const getTimestampFromEpochSeconds = (inputTime, outputFormat) =>
{
    const epochSeconds = Number(inputTime["epoch"]);

    if (!Number.isFinite(epochSeconds))
        return getTimestampFromEpoch({ timezone: inputTime["timezone"] }, outputFormat);

    return getTimestampFromEpoch
    (
        {
            ...inputTime,
            epoch: epochSeconds * convert(1, "seconds").to("milliseconds")
        },
        outputFormat
    );
};

export const getTimestampFromEpochMilliseconds = (inputTime, outputFormat) => getTimestampFromEpoch(inputTime, outputFormat);
