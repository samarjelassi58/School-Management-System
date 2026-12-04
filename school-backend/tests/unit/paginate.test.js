const { paginate } = require("../../utils/paginate");

const makeModel = (data, total) => ({
  find: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  lean: jest.fn().mockResolvedValue(data),
  countDocuments: jest.fn().mockResolvedValue(total),
});

describe("utils/paginate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("retourne les données et la pagination par défaut", async () => {
    const Model = makeModel([{ _id: "1" }, { _id: "2" }], 2);

    const result = await paginate(Model, {});

    expect(Model.find).toHaveBeenCalledWith({});
    expect(Model.skip).toHaveBeenCalledWith(0);
    expect(Model.limit).toHaveBeenCalledWith(20);
    expect(Model.sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(Model.lean).toHaveBeenCalled();
    expect(Model.countDocuments).toHaveBeenCalledWith({});
    expect(result.data).toEqual([{ _id: "1" }, { _id: "2" }]);
    expect(result.pagination).toEqual({
      page: 1,
      limit: 20,
      total: 2,
      totalPages: 1,
    });
  });

  test("applique page et limit personnalisés", async () => {
    const Model = makeModel([], 55);

    const result = await paginate(Model, {}, { page: 3, limit: 10 });

    expect(Model.skip).toHaveBeenCalledWith(20);
    expect(Model.limit).toHaveBeenCalledWith(10);
    expect(result.pagination).toEqual({
      page: 3,
      limit: 10,
      total: 55,
      totalPages: 6,
    });
  });

  test("borne la page à un minimum de 1", async () => {
    const Model = makeModel([], 0);

    await paginate(Model, {}, { page: -5, limit: 0 });

    expect(Model.skip).toHaveBeenCalledWith(0);
    expect(Model.limit).toHaveBeenCalledWith(1);
  });

  test("borne le limit entre 1 et 100", async () => {
    const Model = makeModel([], 0);

    await paginate(Model, {}, { limit: 999 });
    expect(Model.limit).toHaveBeenCalledWith(100);

    await paginate(Model, {}, { limit: 0 });
    expect(Model.limit).toHaveBeenCalledWith(1);
  });

  test("utilise un filtre de requête", async () => {
    const Model = makeModel([], 0);

    await paginate(Model, { actif: true });

    expect(Model.find).toHaveBeenCalledWith({ actif: true });
    expect(Model.countDocuments).toHaveBeenCalledWith({ actif: true });
  });

  test("applique un tri personnalisé", async () => {
    const Model = makeModel([], 0);

    await paginate(Model, {}, { sort: { nom: 1 } });

    expect(Model.sort).toHaveBeenCalledWith({ nom: 1 });
  });
});
