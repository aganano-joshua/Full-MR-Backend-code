import { Op } from "sequelize";
import { Movie } from "../config/db";

export interface ListOptions {
  search?: string;
  genre?: string;
  page?: number;
  size?: number;
}

export async function listMovies(opts: ListOptions) {
  const page = Math.max(1, opts.page ?? 1);
  const size = Math.min(100, Math.max(1, opts.size ?? 20));

  const where: any = {};
  if (opts.search) where.title = { [Op.iLike]: `%${opts.search}%` };
  if (opts.genre) where.genres = { [Op.contains]: [opts.genre] };

  const { rows, count } = await Movie.findAndCountAll({
    where,
    limit: size,
    offset: (page - 1) * size,
    order: [["title", "ASC"]],
  });

  return { page, size, count, items: rows };
}

export async function getMovieById(id: string) {
  return Movie.findByPk(id);
}

export async function createMovie(data: {
  title: string;
  externalId?: string;
  year?: number;
  genres?: string[];
  metadata?: object;
}) {
  return Movie.create({
    title: data.title,
    externalId: data.externalId ?? null,
    year: data.year ?? null,
    genres: data.genres ?? [],
    metadata: data.metadata ?? {},
  });
}

export async function updateMovie(
  id: string,
  data: Partial<{ title: string; externalId: string; year: number; genres: string[]; metadata: object }>
) {
  const m = await Movie.findByPk(id);
  if (!m) return null;
  await m.update(data);
  return m;
}

export async function deleteMovie(id: string) {
  return Movie.destroy({ where: { id } });
}
