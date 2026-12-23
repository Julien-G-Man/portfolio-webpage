# Sources

- `python/nanonet/`: NanoNet (https://github.com/Julien-G-Man/nanonet) at
  commit 5c3f62e, unchanged. The playground needs its `on_step` callback in
  `MLP.train`.
- `mnist-subset.npz`: 6,000 training and 1,000 test images drawn at random
  (seed 0) from MNIST (Yann LeCun, Corinna Cortes and Christopher J.C. Burges),
  stored as uint8 pixels, 784 per image.
