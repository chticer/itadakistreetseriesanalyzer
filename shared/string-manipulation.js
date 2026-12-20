export const replaceContent = (value, patterns) =>
{
    try
    {
        return value.replace(new RegExp(Object.keys(patterns).join("|"), "g"), (pattern) => patterns[pattern]);
    }
    catch
    {
        return value;
    }
};
