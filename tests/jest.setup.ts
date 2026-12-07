import { jest, afterEach, afterAll } from "@jest/globals";
// Always mock firestore in every test
jest.mock("../config/firebaseConfig", () => ({
    auth: {
        verifyIdToken: jest.fn(async () => ({
            uid: "testId",
            role: "admin",
        })),
        getUser: jest.fn(),
    },
    db: {
        collection: jest.fn(),
        runTransaction: jest.fn(),
        batch: jest.fn(),
    },
}));

afterEach(() => {
    jest.clearAllMocks();
});

afterAll(() => {
    jest.resetModules();
});
