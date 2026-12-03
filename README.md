<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/wordmark_dark.png">
    <img src="assets/wordmark_light.png" width="520" alt="GRAVITY: physically grounded audio-visual object removal">
  </picture>
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.00215"><img src="https://img.shields.io/badge/arXiv-2612.00215-b31b1b.svg" alt="arXiv"></a>
  <a href="https://zijuncui.com/GRAVITY/"><img src="https://img.shields.io/badge/Project%20Page-zijuncui.com%2FGRAVITY-blue" alt="Project Page"></a>
  <a href="https://huggingface.co/datasets/ZijunCui/IsaacWave"><img src="https://img.shields.io/badge/Dataset-IsaacWave-yellow" alt="HF Dataset"></a>
</p>

<p align="center">
  <a href="https://zijuncui.com/">Zijun Cui</a><sup>1</sup>&nbsp;&nbsp;
  <a href="https://weiguopian.github.io/">Weiguo Pian</a><sup>2,3,*</sup>&nbsp;&nbsp;
  <a href="https://kaiw7.github.io/">Kai Wang</a><sup>4,*</sup>&nbsp;&nbsp;
  <a href="https://sakshamsingh1.github.io/">Saksham Singh Kushwaha</a><sup>1,*</sup><br>
  <a href="https://sayannag.github.io/">Sayan Nag</a><sup>5</sup>&nbsp;&nbsp;
  <a href="https://livreq.github.io/">Qi Chen</a><sup>2,3</sup>&nbsp;&nbsp;
  <a href="https://kuldeepkulkarni.github.io/">Kuldeep Kulkarni</a><sup>5,†</sup>&nbsp;&nbsp;
  <a href="https://www.yapengtian.com/">Yapeng Tian</a><sup>1,†</sup>
</p>

<p align="center">
  <sup>1</sup>University of Texas at Dallas&nbsp;&nbsp;
  <sup>2</sup>ELLIS Institute Finland&nbsp;&nbsp;
  <sup>3</sup>Aalto University&nbsp;&nbsp;
  <sup>4</sup>University of Toronto&nbsp;&nbsp;
  <sup>5</sup>Adobe Research<br>
  <sup>*</sup>Equal contribution&nbsp;&nbsp;
  <sup>†</sup>Equal advising
</p>

https://github.com/user-attachments/assets/003fa77e-e963-4bbc-b699-006ffac09a8b

We define a new task: Physically Grounded Audio-Visual Object Removal, which requires a model to remove an object and rewrite the consequences of the removal. We use only our simulated dataset IsaacWave to train our model GRAVITY. And it generalizes to real recordings better than commercial models like Gemini Omni and open-source models like MiniMax on the task.

## Examples

🎧 Click an example to play it with sound.

<p align="center">Simulated scenes</p>

<p align="center">
  <a href="https://zijuncui.com/assets/teasers/gravity/brass_cylinder.mp4"><img src="assets/ex_brass_cylinder.gif" width="49%" alt="Brass cylinder"></a>&nbsp;<a href="https://zijuncui.com/assets/teasers/gravity/plastic_block.mp4"><img src="assets/ex_plastic_block.gif" width="49%" alt="Plastic block"></a>
</p>

<p align="center">Real recordings</p>

<p align="center">
  <a href="https://zijuncui.com/assets/teasers/gravity/metal_sheet.mp4"><img src="assets/ex_metal_sheet.gif" width="49%" alt="Metal sheet"></a>&nbsp;<a href="https://zijuncui.com/assets/teasers/gravity/aluminum_slab.mp4"><img src="assets/ex_aluminum_slab.gif" width="49%" alt="Aluminum slab"></a>
</p>

<p align="center">
  <a href="https://zijuncui.com/assets/teasers/gravity/middle_slab.mp4"><img src="assets/ex_middle_slab.gif" width="49%" alt="Middle slab"></a>&nbsp;<a href="https://zijuncui.com/assets/teasers/gravity/aluminum_blocks.mp4"><img src="assets/ex_aluminum_blocks.gif" width="49%" alt="Aluminum blocks"></a>
</p>

## IsaacWave

<img src="assets/wall_sim.gif" width="100%" alt="IsaacWave">

Each scene is simulated with and without the target object in Isaac Sim, and its sound is solved with modal synthesis and a GPU-accelerated wave solver: 49.6 hours of audio and video counterfactual pairs from 11,391 scenes, on [Hugging Face](https://huggingface.co/datasets/ZijunCui/IsaacWave) under CC BY 4.0.

```python
from datasets import load_dataset
pairs = load_dataset("ZijunCui/IsaacWave", "pairs", split="test", streaming=True)
```

## IsaacWave-Real

<img src="assets/wall_real.gif" width="100%" alt="IsaacWave-Real">

52 pairs filmed in the real world, each with and without the object. GRAVITY is trained only in simulation and tested on them.

## Release

- **IsaacWave**: on [Hugging Face](https://huggingface.co/datasets/ZijunCui/IsaacWave), CC BY 4.0
- **GRAVITY weights**: to be released

## Citation

```bibtex
@misc{cui2026gravityphysicallygroundedaudiovisual,
      title={GRAVITY: Physically Grounded Audio-Visual Object Removal}, 
      author={Zijun Cui and Weiguo Pian and Kai Wang and Saksham Singh Kushwaha and Sayan Nag and Qi Chen and Kuldeep Kulkarni and Yapeng Tian},
      year={2026},
      eprint={2612.00215},
      archivePrefix={arXiv},
      primaryClass={cs.CV},
      url={https://arxiv.org/abs/2612.00215}, 
}
```
