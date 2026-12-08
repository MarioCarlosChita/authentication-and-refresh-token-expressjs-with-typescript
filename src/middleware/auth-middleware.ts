import { NextFunction, Request, Response } from "express";
import { JwtService } from "../services/jwt-service";
import { TokenRepository } from "../repository/token-repository";
import {Token} from "../entity/token";

export const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const header:string|undefined = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "unauthorized",
            status: 401,
        });
    }

    const token:string = header.split(" ")[1];
    if (!token) {
        return res.status(401).json({
            message: "unauthorized",
            status: 401,
        });
    }

    const isTokenValid:boolean = JwtService.isAcessTokenValid(token);
    if (!isTokenValid) {
        return res.status(401).json({
            message: "unauthorized",
            status: 401,
        });
    }

    const tokenRepository: TokenRepository = new TokenRepository();
    const accessTokenResult:Token |null = await tokenRepository.findAccessToken(token);

    if (accessTokenResult?.revokedAt) {
        return res.status(401).json({
            message: "unauthorized",
            status: 401,
        });
    } 
    
    req.userId=accessTokenResult?.userId;
    next();
}