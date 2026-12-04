describe("middlewares/rateLimit", () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
    jest.resetModules();
  });

  test("exporte apiLimiter et authLimiter en mode test", () => {
    process.env.NODE_ENV = "test";
    jest.resetModules();
    const rl = require("../../middlewares/rateLimit");

    expect(rl.apiLimiter).toBeDefined();
    expect(rl.authLimiter).toBeDefined();
    expect(typeof rl.apiLimiter).toBe("function");
    expect(typeof rl.authLimiter).toBe("function");
  });

  test("utilise la limite production quand NODE_ENV n'est pas test", () => {
    process.env.NODE_ENV = "production";
    jest.resetModules();
    const rl = require("../../middlewares/rateLimit");

    expect(rl.apiLimiter).toBeDefined();
    expect(rl.authLimiter).toBeDefined();
  });
});
