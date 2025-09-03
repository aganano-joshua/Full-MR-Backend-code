import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { Movie, Rating, sequelize } from "../config/db";

async function importMovies() {
  const file = path.join(__dirname, "../../src/data/movies.csv");
  const movies: any[] = [];

  return new Promise<void>((resolve, reject) => {
    fs.createReadStream(file)
      .pipe(csv())
      .on("data", (row) => {
        movies.push({
          id: row.movieId,
          title: row.title,
          genres: row.genres ? row.genres.split("|") : [],
        });
      })
      .on("end", async () => {
        await Movie.bulkCreate(movies, { ignoreDuplicates: true });
        console.log(`✅ Imported ${movies.length} movies`);
        resolve();
      })
      .on("error", reject);
  });
}

async function importRatings() {
  const file = path.join(__dirname, "../../src/data/ratings.csv");
  const ratings: any[] = [];

  return new Promise<void>((resolve, reject) => {
    fs.createReadStream(file)
      .pipe(csv())
      .on("data", (row) => {
        ratings.push({
          userId: row.userId,
          movieId: row.movieId,
          rating: parseFloat(row.rating),
        });
      })
      .on("end", async () => {
        await Rating.bulkCreate(ratings, { ignoreDuplicates: true });
        console.log(`✅ Imported ${ratings.length} ratings`);
        resolve();
      })
      .on("error", reject);
  });
}

(async () => {
  try {
    await sequelize.sync({ force: true });
    await importMovies();
    await importRatings();
    console.log("🎉 Import complete");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
