"""Train a NanoNet MLP on handwritten digits (a 6,000-image MNIST subset).

`config` holds the settings from the page. While it trains, the page shows
each hidden neuron's incoming weights as a 28x28 image, and the model's
current guesses for a few test digits.
"""
import numpy as np
from nanonet import MLP
import playground

data = np.load("mnist-subset.npz")
X_train, y_train = data["x_train"] / 255.0, data["y_train"].astype(int)
X_test, y_test = data["x_test"] / 255.0, data["y_test"].astype(int)

WATCH = 16   # test digits shown with live predictions
CHECK = 500  # test digits used for the live accuracy

model = MLP(n_in=784, n_hidden=config["hidden"], n_out=10, seed=config["seed"])
playground.send("samples", images=X_test[:WATCH], labels=y_test[:WATCH])

progress = {"epoch": 0, "step": 0}
recent_losses = []


def draw():
    playground.send(
        "step",
        epoch=progress["epoch"],
        step=progress["step"],
        loss=np.mean(recent_losses) if recent_losses else None,
        accuracy=(model.predict(X_test[:CHECK]) == y_test[:CHECK]).mean(),
        weights=model.W1.data,                        # 784 x hidden
        probabilities=model.forward(X_test[:WATCH]).data,  # WATCH x 10
    )
    recent_losses.clear()


def on_step(epoch, step, loss):
    progress.update(epoch=epoch + 1, step=step)
    recent_losses.append(loss)
    action = playground.control()
    if action == playground.DRAW:
        draw()
    return action != playground.STOP


draw()  # the untrained model
model.train(X_train, y_train, epochs=config["epochs"], batch=config["batch"], lr=config["lr"],
            verbose=False, on_step=on_step)
draw()
playground.send("result", accuracy=(model.predict(X_test) == y_test).mean())
