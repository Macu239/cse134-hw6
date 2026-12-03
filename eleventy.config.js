/**
 * Eleventy configuration for the portfolio.
 * Source lives in src/, the generated site is written to _site/.
 * @param {import("@11ty/eleventy").UserConfig} eleventyConfig
 * @returns {object} Directory settings for the build.
 */
module.exports = function (eleventyConfig) {
  // Static assets are copied to _site as-is.
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/resume");

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
    },
  };
};
