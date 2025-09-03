import { Request, Response } from "express";
import { Movie } from "../config/db";
import { Op } from "sequelize";
import { toInt } from "../utils/pagination";

export async function list(req: Request, res: Response) {
  const { search, genre } = req.query as { search?: string; genre?: string };
  const page = toInt(req.query.page, 1);
  const size = Math.min(toInt(req.query.size, 20), 100);
  const where: any = {};
  if (search) where.title = { [Op.iLike]: `%${search}%` };
  if (genre) where.genres = { [Op.contains]: [genre] };
  const { rows, count } = await Movie.findAndCountAll({ where, limit: size, offset: (page-1)*size, order: [["title","ASC"]] });
  res.json({ page, size, count, items: rows });
}

export async function getById(req: Request, res: Response) {
  const m = await Movie.findByPk(req.params.id);
  if (!m) return res.status(404).json({ message: "not found" });
  res.json(m);
}
