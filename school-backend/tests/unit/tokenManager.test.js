const {
  addToBlacklist,
  isTokenBlacklisted,
} = require("../../utils/tokenManager");
const RevokedToken = require("../../models/RevokedToken");

jest.mock("../../models/RevokedToken");

describe("utils/tokenManager", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("un jeton révoqué est refusé jusqu'à son expiration puis retiré", async () => {
    const token = "test-token";
    const tokenHash = RevokedToken.hashToken(token);

    RevokedToken.create.mockResolvedValue({ tokenHash, expiresAt: new Date(Date.now() + 60000) });
    RevokedToken.findOne.mockResolvedValue({ tokenHash, expiresAt: new Date(Date.now() + 60000) });

    await addToBlacklist(token, Date.now() + 60000);
    expect(await isTokenBlacklisted(token)).toBe(true);

    RevokedToken.findOne.mockResolvedValue(null);
    expect(await isTokenBlacklisted(token)).toBe(false);
  });

  test("un jeton non révoqué n'est pas signalé", async () => {
    RevokedToken.findOne.mockResolvedValue(null);
    expect(await isTokenBlacklisted("jamais-vu")).toBe(false);
  });
});