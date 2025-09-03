from fastapi import FastAPI
from pydantic import BaseModel
import tensorflow as tf
import numpy as np

app = FastAPI()

# --- fake training for demo ---
users = ["u1", "u2", "u3"]
items = ["m1", "m2", "m3", "m4"]
user_index = {u:i for i,u in enumerate(users)}
item_index = {m:i for i,m in enumerate(items)}

DIM = 32

def build_model(num_users, num_items):
    user_in = tf.keras.Input(shape=(1,), dtype="int32", name="user")
    item_in = tf.keras.Input(shape=(1,), dtype="int32", name="item")

    u_emb = tf.keras.layers.Embedding(num_users, DIM)(user_in)
    i_emb = tf.keras.layers.Embedding(num_items, DIM)(item_in)

    u = tf.keras.layers.Flatten()(u_emb)
    v = tf.keras.layers.Flatten()(i_emb)

    x = tf.keras.layers.Concatenate()([u,v])
    x = tf.keras.layers.Dense(64, activation="relu")(x)
    x = tf.keras.layers.Dense(32, activation="relu")(x)
    out = tf.keras.layers.Dense(1)(x)

    model = tf.keras.Model([user_in, item_in], out)
    model.compile(optimizer="adam", loss="mse")
    return model

model = build_model(len(users), len(items))

class RecommendRequest(BaseModel):
    user_id: str
    limit: int = 5

@app.post("/recommend")
def recommend(req: RecommendRequest):
    if req.user_id not in user_index:
        return {"recommendations": []}

    u_idx = user_index[req.user_id]
    i_idx = np.arange(len(items))

    preds = model.predict([np.full(len(items), u_idx), i_idx], verbose=0).flatten()
    ranked = sorted(zip(items, preds), key=lambda x: -x[1])[:req.limit]

    return {"recommendations": [{"movieId": m, "score": float(s)} for m,s in ranked]}
