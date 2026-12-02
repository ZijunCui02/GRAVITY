<p align="center">
  <img src="assets/banner.gif" width="100%" alt="GRAVITY">
</p>

<h1 align="center">GRAVITY: Physically Grounded Audio-Visual Object Removal</h1>

<p align="center">
  Zijun Cui<sup>1</sup> · Weiguo Pian<sup>2,3,*</sup> · Kai Wang<sup>4,*</sup> · Saksham Singh Kushwaha<sup>1,*</sup><br>
  Sayan Nag<sup>5</sup> · Qi Chen<sup>2,3</sup> · Kuldeep Kulkarni<sup>5,†</sup> · Yapeng Tian<sup>1,†</sup>
</p>

<p align="center">
  <sup>1</sup>University of Texas at Dallas · <sup>2</sup>ELLIS Institute Finland · <sup>3</sup>Aalto University · <sup>4</sup>University of Toronto · <sup>5</sup>Adobe Research<br>
  <sup>*</sup>Equal contribution · <sup>†</sup>Equal advising
</p>

<p align="center">
  <a href="https://arxiv.org/abs/2612.00215">Paper</a> ·
  <a href="https://zijuncui.com/GRAVITY/">Project page</a> ·
  <a href="https://zijuncui.com/GRAVITY/results/">Results</a> ·
  <a href="https://huggingface.co/datasets/ZijunCui/IsaacWave">Dataset</a>
</p>

<p align="center">
  <img src="assets/real_metal_sheet.gif" width="100%" alt="Input, GRAVITY and Gemini Omni Flash on a real recording">
</p>
<p align="center"><sub>Remove the flat grey metal sheet lying across the tops of the two cardboard boxes. Input · GRAVITY · Gemini Omni Flash. With sound on the <a href="https://zijuncui.com/GRAVITY/">project page</a>.</sub></p>

Removing an object from interactions changes the state of the world, and a different state leads to a different future: other objects could take new paths, contact new objects of different materials, and make new sounds. We introduce physically grounded audio-visual object removal, a new task that requires the edited audio and video to follow the causal consequences described in the removal instruction consistently with mechanics and acoustics. To observe how the same scene evolves from different world states, we simulate each scene with and without the target object in Isaac Sim and solve for the sound with modal synthesis and a GPU-accelerated wave solver. From these simulations, we build IsaacWave, the first dataset of its kind, with 49.6 hours of audio and video counterfactual pairs. We then train GRAVITY by fine-tuning a pretrained joint audio-video diffusion model (LTX-2.5) on IsaacWave and using two control branches to condition the model on a visual mask and an audio mask.

## IsaacWave

<img src="assets/isaacwave_pair.gif" width="100%" alt="Input, target, visual mask and segmentation of an IsaacWave pair">

49.6 hours of audio and video counterfactual pairs from 11,391 simulated scenes, on [Hugging Face](https://huggingface.co/datasets/ZijunCui/IsaacWave) under CC BY 4.0.

```python
from datasets import load_dataset
pairs = load_dataset("ZijunCui/IsaacWave", "pairs", split="test", streaming=True)
```

## Release

| | |
|---|---|
| IsaacWave | [Hugging Face](https://huggingface.co/datasets/ZijunCui/IsaacWave) |
| GRAVITY weights | to be released |

## Citation

```bibtex
@article{cui2026gravity,
  title   = {GRAVITY: Physically Grounded Audio-Visual Object Removal},
  author  = {Cui, Zijun and Pian, Weiguo and Wang, Kai and Kushwaha, Saksham Singh and Nag, Sayan and Chen, Qi and Kulkarni, Kuldeep and Tian, Yapeng},
  journal = {arXiv preprint arXiv:2612.00215},
  year    = {2026}
}
```
