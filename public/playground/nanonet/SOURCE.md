# Sources

- `python/nanonet/`: NanoNet (https://github.com/Julien-G-Man/nanonet) at
  commit b158919, plus the `on_step` callback in `MLP.train` that the
  playground needs. Replace with the upstream files once that change is pushed.
- `mnist-subset.npz`: 6,000 training and 1,000 test images drawn at random
  (seed 0) from MNIST (Yann LeCun, Corinna Cortes and Christopher J.C. Burges),
  stored as uint8 pixels, 784 per image.
