const chai = require("chai")
const expect = chai.expect;
const __helper = require("../helpers");

describe("__helper#", () => {
  it("should be a good uuid", () => {
    const uuid = __helper.uuid();
    expect(__helper.isUuid(uuid)).equal(true);
  });

  it("should be a bad uuid", () => {
    const uuid = 'invalid uuid';
    expect(__helper.isUuid(uuid)).equal(false);
  });

  it("should reject a string that only contains a uuid", () => {
    expect(__helper.isUuid('x' + __helper.uuid() + 'y')).equal(false);
  });

  it("should not take null for an object", () => {
    expect(__helper.isObject(null)).equal(false);
    expect(__helper.isObject({})).equal(true);
  });
});
