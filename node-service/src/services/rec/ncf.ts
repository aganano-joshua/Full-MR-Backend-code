// import axios from "axios";

// export async function getRecommendations(userId: string, limit: number) {
//   try {
//     const response = await axios.post(`${process.env.ML_SERVICE_URL}/recommend`, {
//       user_id: userId,
//       limit: limit
//     });
//     return response.data.recommendations;
//   } catch (err:any) {
//     console.error("ML service error:", err.message);
//     return [];
//   }
// }

// import axios from "axios";

// const NCF_API = process.env.NCF_API || "http://localhost:8000";

// export async function getRecommendations(userId: number, limit = 20) {
//   console.log("NCF", userId, limit);
//   try {
//     const res = await axios.get(`${NCF_API}/recommend/1?top_k=10`);
//     return res.data.results.map((x: any) => ({
//       movieId: String(x.movieId),
//       score: 1.0, // NCF returns no score, just rank → normalize if needed
//       movie: { title: x.title, genres: x.genres },
//     }));
//   } catch (err) {
//     console.error("❌ NCF request failed", err);
//     return [];
//   }
// }

import axios from "axios";

const NCF_API = process.env.NCF_API || "http://localhost:8000";

export async function getRecommendations(userId: number, limit = 20) {
  try {
    console.log("NCF", userId, limit);
    const res = await axios.get(`${NCF_API}/recommend/${userId}?top_k=${limit}`);
    console.log("NCF response", res.data.results);
    // return res.data.results.map((x: any) => ({
    //   movieId: x.movieId,
    //   score: 1.0, // if NCF doesn’t return scores, keep a placeholder or normalize
    //   movie: { title: x.title, genres: x.genres },
    // }));

    return res.data.results.map((x: any) => ({
      movieId: String(x.movieId),
      score: x.rank,
      movie: { title: x.title, genres: x.genres },
    }));

  } catch (err) {
    console.error("❌ NCF request failed", err);
    return [];
  }
}

// getRecommendations(1,10).then(console.log).catch(console.error);


// npm install --save-dev ts-node typescript @types/node
// npx ts-node src/scripts/importData.ts