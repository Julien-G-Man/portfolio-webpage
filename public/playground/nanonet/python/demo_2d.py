"""Train a NanoNet MLP to tell two classes of 2D points apart.

`config` holds the settings from the page. The background of the plot is the
model's prediction for every point on a grid, redrawn as it trains.
"""
import numpy as np
from nanonet import MLP
import playground

GRID = 64      # the background is a GRID x GRID mesh of predictions
EXTENT = 1.25  # the plot spans -EXTENT..EXTENT on both axes


def make_dataset(kind, n=300, noise=0.1, seed=0):
    rng = np.random.default_rng(seed)
    if kind == "xor":
        X = rng.uniform(-1, 1, (n, 2))
        y = ((X[:, 0] > 0) ^ (X[:, 1] > 0)).astype(int)
    elif kind == "circle":
        X = rng.uniform(-1, 1, (n, 2))
        y = (np.hypot(X[:, 0], X[:, 1]) < 0.6).astype(int)
    elif kind == "moons":
        t = rng.uniform(0, np.pi, n // 2)
        upper = np.c_[np.cos(t), np.sin(t)]
        lower = np.c_[1 - np.cos(t), 0.5 - np.sin(t)]
        X = (np.r_[upper, lower] - [0.5, 0.25]) / 1.45
        y = np.r_[np.zeros(n // 2), np.ones(n // 2)].astype(int)
    else:  # two interleaved spirals
        r = np.linspace(0.05, 1, n // 2)
        t = np.linspace(0, 3 * np.pi, n // 2)
        arm = np.c_[r * np.cos(t), r * np.sin(t)]
        X = np.r_[arm, -arm]
        y = np.r_[np.zeros(n // 2), np.ones(n // 2)].astype(int)
    return X + rng.normal(0, noise / 2, X.shape), y


X, y = make_dataset(config["dataset"], noise=config["noise"], seed=config["seed"])
axis = np.linspace(-EXTENT, EXTENT, GRID)
mesh = np.stack(np.meshgrid(axis, axis), axis=-1).reshape(-1, 2)

model = MLP(n_in=2, n_hidden=config["hidden"], n_out=2, seed=config["seed"])
playground.send("dataset", points=X, labels=y)

progress = {"epoch": 0, "step": 0}
recent_losses = []


def draw():
    playground.send(
        "step",
        epoch=progress["epoch"],
        step=progress["step"],
        loss=np.mean(recent_losses) if recent_losses else None,
        accuracy=(model.predict(X) == y).mean(),
        boundary=model.forward(mesh).data[:, 1],
        # The network view replays training points through these weights.
        W1=model.W1.data, b1=model.b1.data, W2=model.W2.data, b2=model.b2.data,
    )
    recent_losses.clear()


def on_step(epoch, step, loss):
    progress.update(epoch=epoch + 1, step=step)
    recent_losses.append(loss)
    return playground.tick(draw)


draw()  # the untrained model
model.train(X, y, epochs=config["epochs"], batch=config["batch"], lr=config["lr"],
            verbose=False, on_step=on_step)
draw()
