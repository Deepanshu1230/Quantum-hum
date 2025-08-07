"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
const client_1 = require("@prisma/client");
const express_1 = __importDefault(require("express"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
exports.userRouter = (0, express_1.default)();
dotenv_1.default.config();
exports.userRouter.post("/signup", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const prisma = new client_1.PrismaClient();
    const { email, password, name } = req.body;
    const hash = yield bcrypt_1.default.hash(password, 10);
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }
    try {
        const users = yield prisma.user.create({
            data: {
                email,
                name,
                password: hash,
            },
        });
        const token = yield jsonwebtoken_1.default.sign({ id: users.id }, secret);
        res.send({
            jwt: token,
            users,
        });
    }
    catch (e) {
        console.error(e);
        res.status(500).json({ error: "Signup failed" });
    }
}));
exports.userRouter.get("/signin", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const prisma = new client_1.PrismaClient();
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error("JWT_SECRET is not defined");
        }
        const body = req.body;
        const user = yield prisma.user.findUnique({
            where: {
                email: body.email,
            }
        });
        if (!user) {
            return res.status(403).json({
                message: "Incorrect Credentials"
            });
        }
        const verifyPassword = bcrypt_1.default.compareSync(body.password, user.password);
        if (!verifyPassword) {
            res.status(403).json({
                message: "Enter Valid Password"
            });
        }
        const token = yield jsonwebtoken_1.default.sign({ id: user.id }, secret);
        res.json({
            jwt: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            }
        });
    }
    catch (e) {
        res.status(403).json({
            message: "Enter Valid Details"
        });
    }
}));
