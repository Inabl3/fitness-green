/*
MIT License

Copyright (c) 2026 humanforge contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
/* HumanForge (MIT, https://github.com/abdulrehman043/humanforge), version navigateur sans décompression. Données humaines : MakeHuman, CC0. */

// ../../home/user/abdulrehman043/humanforge/src/human/runtime.ts
import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  FrontSide,
  Group,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Skeleton,
  SkinnedMesh,
  TextureLoader,
  Vector3
} from "three";

// stub/fflate.js
var gunzipSync = (x) => x;

// ../../home/user/abdulrehman043/humanforge/src/human/sliders.ts
var lr = (dir, name) => [`${dir}/l-${name}`, `${dir}/r-${name}`];
var pair = (id, label, group, dir, base, n = "decr", p = "incr") => ({ id, label, group, neg: [`${dir}/${base}-${n}`], pos: [`${dir}/${base}-${p}`] });
var pairLR = (id, label, group, dir, base, n = "decr", p = "incr") => ({ id, label, group, neg: lr(dir, `${base}-${n}`), pos: lr(dir, `${base}-${p}`) });
var one = (id, label, group, target) => ({ id, label, group, neg: [], pos: [target] });
var DETAIL_SLIDERS = [
  // head & face shape
  pair("headWidth", "Head width", "head", "head", "head-scale-horiz"),
  pair("headHeight", "Head height", "head", "head", "head-scale-vert"),
  pair("headDepth", "Head depth", "head", "head", "head-scale-depth"),
  pair("faceFat", "Face fullness", "head", "head", "head-fat"),
  one("headOval", "Oval face", "head", "head/head-oval"),
  one("headRound", "Round face", "head", "head/head-round"),
  one("headSquare", "Square face", "head", "head/head-square"),
  one("headHeart", "Heart face", "head", "head/head-invertedtriangular"),
  pair("foreheadHeight", "Forehead height", "head", "forehead", "forehead-scale-vert"),
  pair("foreheadSlope", "Forehead slope", "head", "forehead", "forehead-trans", "backward", "forward"),
  pair("jaw", "Jaw width", "head", "chin", "chin-bones"),
  pair("chinWidth", "Chin width", "head", "chin", "chin-width"),
  pair("chinHeight", "Chin height", "head", "chin", "chin-height"),
  pair("chinProminence", "Chin prominence", "head", "chin", "chin-prominent"),
  pair("chinCleft", "Chin cleft", "head", "chin", "chin-cleft"),
  pairLR("cheekBones", "Cheekbones", "head", "cheek", "cheek-bones"),
  pairLR("cheekVolume", "Cheek volume", "head", "cheek", "cheek-volume"),
  // eyes & brows
  pairLR("eyeSize", "Eye size", "eyes", "eyes", "eye-scale"),
  pairLR("eyeOpening", "Eye opening", "eyes", "eyes", "eye-height2"),
  pairLR("eyeSpacing", "Eye spacing", "eyes", "eyes", "eye-trans", "in", "out"),
  pairLR("eyeHeight", "Eye height", "eyes", "eyes", "eye-trans", "down", "up"),
  pairLR("eyeTilt", "Eye tilt", "eyes", "eyes", "eye-corner1", "down", "up"),
  pairLR("eyeFold", "Eyelid fold", "eyes", "eyes", "eye-epicanthus", "in", "out"),
  pairLR("eyeBags", "Eye bags", "eyes", "eyes", "eye-bag"),
  pair("browHeight", "Brow height", "eyes", "eyebrows", "eyebrows-trans", "down", "up"),
  pair("browAngle", "Brow angle", "eyes", "eyebrows", "eyebrows-angle", "down", "up"),
  pair("browDepth", "Brow ridge", "eyes", "eyebrows", "eyebrows-trans", "backward", "forward"),
  // nose
  pair("noseWidth", "Nose width", "nose", "nose", "nose-scale-horiz"),
  pair("noseLength", "Nose length", "nose", "nose", "nose-scale-vert"),
  pair("noseDepth", "Nose projection", "nose", "nose", "nose-scale-depth"),
  pair("noseBridge", "Bridge width", "nose", "nose", "nose-width1"),
  pair("noseHump", "Nose hump", "nose", "nose", "nose-hump"),
  pair("noseTip", "Tip up/down", "nose", "nose", "nose-point", "down", "up"),
  pair("noseTipWidth", "Tip width", "nose", "nose", "nose-point-width"),
  pair("nostrils", "Nostril width", "nose", "nose", "nose-nostrils-width"),
  pair("noseFlare", "Nostril flare", "nose", "nose", "nose-flaring"),
  // mouth
  pair("mouthWidth", "Mouth width", "mouth", "mouth", "mouth-scale-horiz"),
  pair("mouthHeight", "Mouth position", "mouth", "mouth", "mouth-trans", "down", "up"),
  pair("upperLip", "Upper lip", "mouth", "mouth", "mouth-upperlip-volume"),
  pair("lowerLip", "Lower lip", "mouth", "mouth", "mouth-lowerlip-volume"),
  pair("cupidsBow", "Cupid's bow", "mouth", "mouth", "mouth-cupidsbow"),
  pair("mouthCorners", "Mouth corners", "mouth", "mouth", "mouth-angles", "down", "up"),
  pair("mouthDepth", "Mouth depth", "mouth", "mouth", "mouth-scale-depth"),
  pair("dimples", "Dimples", "mouth", "mouth", "mouth-dimples", "in", "out"),
  // ears
  pairLR("earSize", "Ear size", "ears", "ears", "ear-scale"),
  pairLR("earAngle", "Ear angle", "ears", "ears", "ear-rot", "backward", "forward"),
  pairLR("earLobe", "Ear lobe", "ears", "ears", "ear-lobe"),
  { id: "earPointed", label: "Pointed ears", group: "ears", neg: [], pos: lr("ears", "ear-shape-pointed") },
  // body detail
  pair("neckWidth", "Neck width", "body", "neck", "neck-scale-horiz"),
  pair("neckLength", "Neck length", "body", "neck", "neck-scale-vert"),
  pair("shoulders", "Shoulders", "body", "torso", "measure-shoulder-dist"),
  pair("chest", "Chest", "body", "torso", "measure-bust-circ"),
  pair("waist", "Waist", "body", "torso", "measure-waist-circ"),
  pair("hips", "Hips", "body", "torso", "measure-hips-circ"),
  pair("vShape", "V-shape", "body", "torso", "torso-vshape"),
  pair("belly", "Belly", "body", "stomach", "stomach-pregnant"),
  pair("buttocks", "Buttocks", "body", "buttocks", "buttocks-volume")
];

// ../../home/user/abdulrehman043/humanforge/src/human/glb.ts
var TYPES = {
  5120: Int8Array,
  5121: Uint8Array,
  5122: Int16Array,
  5123: Uint16Array,
  5125: Uint32Array,
  5126: Float32Array
};
var SIZES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function ascii(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return s;
}
function readGlb(buffer) {
  const dv = new DataView(buffer);
  if (dv.getUint32(0, true) !== 1179937895) throw new Error("not a GLB");
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(decodeURIComponent(escape(ascii(new Uint8Array(buffer, 20, jsonLen)))));
  const binStart = 20 + jsonLen + 8;
  const read = (i) => {
    const acc = json.accessors[i];
    const view = json.bufferViews[acc.bufferView];
    const T = TYPES[acc.componentType];
    const size = SIZES[acc.type];
    const out = new T(acc.count * size);
    const start = binStart + (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const stride = view.byteStride ?? size * T.BYTES_PER_ELEMENT;
    if (stride === size * T.BYTES_PER_ELEMENT && start % T.BYTES_PER_ELEMENT === 0) {
      out.set(new T(buffer, start, acc.count * size));
    } else {
      const getter = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[acc.componentType];
      for (let e = 0; e < acc.count; e++) for (let k = 0; k < size; k++) {
        out[e * size + k] = dv[getter](start + e * stride + k * T.BYTES_PER_ELEMENT, true);
      }
    }
    return { array: out, itemSize: size, normalized: !!acc.normalized };
  };
  const prim = json.meshes[0].primitives[0];
  const attributes = {};
  for (const [name, idx] of Object.entries(prim.attributes)) attributes[name] = read(idx);
  const index = read(prim.indices).array;
  return { attributes, index };
}
function toFloat(a) {
  if (a.array instanceof Float32Array) return a.array;
  const out = new Float32Array(a.array.length);
  const max = a.normalized ? a.array instanceof Uint8Array ? 255 : a.array instanceof Uint16Array ? 65535 : a.array instanceof Int8Array ? 127 : a.array instanceof Int16Array ? 32767 : 1 : 1;
  for (let i = 0; i < out.length; i++) out[i] = a.normalized && max !== 1 ? Math.max(-1, a.array[i] / max) : a.array[i];
  return out;
}

// ../../home/user/abdulrehman043/humanforge/src/human/catalog.ts
var CLOTHES = {
  female_casualsuit01: { label: "Casual tee", fit: "female", slot: "outfit" },
  female_casualsuit02: { label: "Casual layers", fit: "female", slot: "outfit" },
  female_elegantsuit01: { label: "Elegant", fit: "female", slot: "outfit" },
  female_sportsuit01: { label: "Sport", fit: "female", slot: "outfit" },
  male_casualsuit01: { label: "Casual 1", fit: "male", slot: "outfit" },
  male_casualsuit02: { label: "Casual 2", fit: "male", slot: "outfit" },
  male_casualsuit03: { label: "Casual 3", fit: "male", slot: "outfit" },
  male_casualsuit04: { label: "Casual 4", fit: "male", slot: "outfit" },
  male_casualsuit05: { label: "Casual 5", fit: "male", slot: "outfit" },
  male_casualsuit06: { label: "Casual 6", fit: "male", slot: "outfit" },
  male_elegantsuit01: { label: "Suit", fit: "male", slot: "outfit" },
  male_worksuit01: { label: "Workwear", fit: "male", slot: "outfit" },
  // MakeHuman community clothes (CC0, see LICENSE.ASSETS.md)
  toigo_camisole_dress_with_full_skirt: { label: "Camisole dress", fit: "female", slot: "outfit" },
  toigo_halter_dress_knee_length: { label: "Halter dress", fit: "female", slot: "outfit" },
  toigo_halter_dress_midi: { label: "Halter midi", fit: "female", slot: "outfit" },
  toigo_halter_dress_with_fluted_skirt: { label: "Halter gown", fit: "female", slot: "outfit" },
  toigo_shift_dress: { label: "Shift dress", fit: "female", slot: "outfit" },
  toigo_keyhole_neck_dress: { label: "Keyhole dress", fit: "female", slot: "outfit" },
  toigo_dress_with_tiered_skirt: { label: "Tiered dress", fit: "female", slot: "outfit" },
  toigo_bodice_dress_with_lace_ruffle_skirt: { label: "Lace ruffle dress", fit: "female", slot: "outfit" },
  toigo_strapless_ruffle_top_dress: { label: "Strapless dress", fit: "female", slot: "outfit" },
  toigo_cut_out_dress: { label: "Cut-out dress", fit: "female", slot: "outfit" },
  toigo_female_suit: { label: "Skirt suit", fit: "female", slot: "outfit" },
  toigo_female_suit_2: { label: "Trouser suit", fit: "female", slot: "outfit" },
  "toigo_female_double-breasted_suit": { label: "Double-breasted suit", fit: "female", slot: "outfit" },
  toigo_male_suit_3: { label: "Suit and tie", fit: "male", slot: "outfit" },
  "toigo_male_double-breasted_suit": { label: "Double-breasted suit", fit: "male", slot: "outfit" },
  toigo_suit_with_dinner_jacket: { label: "Dinner jacket", fit: "male", slot: "outfit" },
  shoes01: { label: "Shoes 1", fit: "unisex", slot: "shoes" },
  shoes02: { label: "Shoes 2", fit: "unisex", slot: "shoes" },
  shoes03: { label: "Shoes 3", fit: "unisex", slot: "shoes" },
  shoes04: { label: "Shoes 4", fit: "unisex", slot: "shoes" },
  shoes05: { label: "Shoes 5", fit: "unisex", slot: "shoes" },
  shoes06: { label: "Shoes 6", fit: "unisex", slot: "shoes" },
  fedora01: { label: "Fedora", fit: "unisex", slot: "hat" },
  fedora_cocked: { label: "Fedora (tilted)", fit: "unisex", slot: "hat" },
  // Generated by tools/build-garments.ts (original, CC0): tintable, see GARMENT_COLORS.
  abaya01: { label: "Abaya", fit: "female", slot: "outfit" },
  jalabiya01: { label: "Jalabiya", fit: "female", slot: "outfit" },
  dress_knee01: { label: "Day dress", fit: "female", slot: "outfit" },
  dress_maxi01: { label: "Maxi dress", fit: "female", slot: "outfit" },
  gown01: { label: "Evening gown", fit: "female", slot: "outfit" },
  hijab01: { label: "Hijab", fit: "female", slot: "headwear" },
  amira01: { label: "Al-amira", fit: "female", slot: "headwear" }
};
var HUMAN_HAIR_COLORS = [
  { id: "black", label: "Black", color: "#1a1412" },
  { id: "darkbrown", label: "Dark brown", color: "#3d2618" },
  { id: "brown", label: "Brown", color: "#6b4428" },
  { id: "lightbrown", label: "Light brown", color: "#9a6a40" },
  { id: "auburn", label: "Auburn", color: "#8e3b1f" },
  { id: "copper", label: "Copper", color: "#c0602c" },
  { id: "darkblonde", label: "Dark blonde", color: "#b88c55" },
  { id: "blonde", label: "Blonde", color: "#e6c88a" },
  { id: "platinum", label: "Platinum", color: "#f2ead8" },
  { id: "grey", label: "Grey", color: "#a8a39c" },
  { id: "white", label: "White", color: "#f4f2ee" }
];
var HUMAN_SKIN_TONES = [
  { id: "porcelain", base: "caucasian2", tint: "#ffffff" },
  { id: "fair", base: "caucasian", tint: "#ffffff" },
  { id: "light", base: "caucasian", tint: "#f4e2cf" },
  { id: "beige", base: "asian", tint: "#ffffff" },
  { id: "warm", base: "asian", tint: "#f2dcc2" },
  { id: "olive", base: "asian", tint: "#e0c4a2" },
  { id: "tan", base: "caucasian", tint: "#d4ad86" },
  { id: "caramel", base: "asian", tint: "#c99f78" },
  { id: "chestnut", base: "asian", tint: "#ab7f5c" },
  { id: "mocha", base: "asian", tint: "#8d6649" },
  { id: "brown", base: "african", tint: "#ffffff" },
  { id: "deep", base: "african", tint: "#d2bcaa" },
  { id: "ebony", base: "african", tint: "#a99383" }
];
function skinBase(id) {
  const eth = id.includes("caucasian") ? "caucasian" : id.includes("african") ? "african" : id.includes("asian") ? "asian" : "caucasian";
  return eth === "caucasian" && /2$/.test(id) ? "caucasian2" : eth;
}
function skinFor(skins, base, age, gender) {
  const eth = base.replace(/2$/, ""), variant = base.endsWith("2") ? "2" : "";
  const g = gender < 0.5 ? "female" : "male";
  const ages = age < 0.24 ? ["young", "middleage", "old"] : age < 0.52 ? ["middleage", "young", "old"] : ["old", "middleage", "young"];
  for (const a of ages) for (const v of [variant, ""]) {
    const id = `${a}_${eth}_${g}${v}`;
    if (skins.includes(id)) return id;
  }
  return skins.find((id) => skinBase(id) === base) ?? skins.find((id) => skinBase(id).replace(/2$/, "") === eth) ?? null;
}
var words = (s) => s.replace(/_/g, " ").replace(/(\d+)$/, " $1").replace(/\s+/g, " ").trim();
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function clothingInfo(id) {
  if (CLOTHES[id]) return CLOTHES[id];
  const slot = id.startsWith("shoes") ? "shoes" : /hijab|amira|shayla|scarf|turban/.test(id) ? "headwear" : /hat|fedora|cap|helmet/.test(id) ? "hat" : "outfit";
  const fit = id.startsWith("female") ? "female" : id.startsWith("male") ? "male" : "unisex";
  return { label: cap(words(id.replace(/^(fe)?male_/, ""))), fit, slot };
}

// ../../home/user/abdulrehman043/humanforge/src/mood.ts
var MOODS = ["neutral", "smiling", "joy", "excited", "sad", "angry", "surprised", "scared", "thoughtful", "confident"];
var DEFAULT_MOOD = "neutral";
var MOOD_ALIASES = { happy: "smiling", smile: "smiling", joyful: "joy", mad: "angry", fear: "scared", afraid: "scared", shocked: "surprised" };
function isMood(v) {
  return typeof v === "string" && MOODS.includes(v);
}
function resolveMood(v, fallback = DEFAULT_MOOD) {
  if (typeof v !== "string") return fallback;
  const k = v.trim().toLowerCase();
  return isMood(k) ? k : MOOD_ALIASES[k] ?? fallback;
}
var MOOD_BLENDSHAPES = {
  neutral: {},
  smiling: { mouthSmile: 0.6, mouthDimple: 0.2, eyeSquintLeft: 0.15, eyeSquintRight: 0.15 },
  joy: {
    mouthSmile: 1,
    mouthDimple: 0.35,
    mouthUpperUp: 0.2,
    jawOpen: 0.22,
    eyeSquintLeft: 0.5,
    eyeSquintRight: 0.5,
    browUpLeft: 0.2,
    browUpRight: 0.2
  },
  excited: {
    mouthSmile: 0.85,
    jawOpen: 0.5,
    mouthUpperUp: 0.15,
    eyeWideLeft: 0.45,
    eyeWideRight: 0.45,
    browUpLeft: 0.55,
    browUpRight: 0.55,
    browInnerUpLeft: 0.3,
    browInnerUpRight: 0.3
  },
  sad: {
    mouthFrown: 0.75,
    mouthPress: 0.2,
    browInnerUpLeft: 0.85,
    browInnerUpRight: 0.85,
    eyeBlinkLeft: 0.18,
    eyeBlinkRight: 0.18,
    eyeSquintLeft: 0.1,
    eyeSquintRight: 0.1
  },
  angry: {
    browDownLeft: 1,
    browDownRight: 1,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.4,
    noseSneerLeft: 0.5,
    noseSneerRight: 0.5,
    nostrilFlareLeft: 0.4,
    nostrilFlareRight: 0.4,
    mouthPress: 0.45,
    mouthFrown: 0.4,
    neckTense: 0.3
  },
  surprised: {
    browUpLeft: 0.9,
    browUpRight: 0.9,
    browInnerUpLeft: 0.5,
    browInnerUpRight: 0.5,
    eyeWideLeft: 0.8,
    eyeWideRight: 0.8,
    jawOpen: 0.55,
    mouthFunnel: 0.3
  },
  scared: {
    browInnerUpLeft: 1,
    browInnerUpRight: 1,
    browUpLeft: 0.4,
    browUpRight: 0.4,
    eyeWideLeft: 0.9,
    eyeWideRight: 0.9,
    mouthStretch: 0.6,
    jawOpen: 0.2,
    mouthFrown: 0.2,
    neckTense: 0.4
  },
  thoughtful: {
    browUpRight: 0.45,
    browDownLeft: 0.2,
    eyeSquintLeft: 0.2,
    eyeSquintRight: 0.2,
    mouthPress: 0.3,
    mouthLeft: 0.3,
    mouthPucker: 0.15
  },
  confident: {
    mouthSmile: 0.35,
    mouthDimple: 0.25,
    mouthLeft: 0.15,
    eyeSquintLeft: 0.2,
    eyeSquintRight: 0.2,
    browOuterUpRight: 0.3
  }
};
function moodBlendshapes(mood, intensity = 1, overrides) {
  const k = Math.max(0, Math.min(1, intensity));
  const out = {};
  for (const [name, w] of Object.entries(MOOD_BLENDSHAPES[resolveMood(mood)])) out[name] = w * k;
  return overrides ? { ...out, ...overrides } : out;
}

// ../../home/user/abdulrehman043/humanforge/src/human/runtime.ts
var DEFAULT_HUMAN = {
  gender: 0.5,
  age: 0.15,
  muscle: 0.5,
  weight: 0.5,
  height: 0.5,
  proportions: 0.5,
  cupSize: 0.5,
  firmness: 0.5,
  african: 1 / 3,
  asian: 1 / 3,
  caucasian: 1 / 3,
  detail: {},
  skin: "young_caucasian_female",
  skinTint: "#ffffff",
  eyes: "brownlight",
  eyebrows: "eyebrow001",
  eyebrowColor: "#3b2a1e",
  eyelashes: "eyelashes01",
  hair: "bob02",
  hairColor: "#3b2a1e",
  clothes: ["female_casualsuit01", "shoes01"]
};
var TIER_PX = { "512": 512, "1k": 1024, "2k": 2048 };
var tierFor = (px) => px >= 2048 ? "2k" : px >= 1024 ? "1k" : "512";
var webTextureLoader = async (url) => new TextureLoader().loadAsync(url);
function unplane16(src, at, n, signed) {
  const out = signed ? new Int16Array(n) : new Uint16Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc = acc + (src[at + i] | src[at + n + i] << 8) & 65535;
    out[i] = acc;
  }
  return out;
}
function unplane8(src, at, n) {
  const out = new Int16Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc = acc + src[at + i] & 255;
    out[i] = acc > 127 ? acc - 256 : acc;
  }
  return out;
}
async function loadHumanPackage(baseUrl, opts = {}) {
  const root = baseUrl.replace(/\/$/, "");
  const rawFetch = opts.fetch ?? (async (u) => (await fetch(u)).arrayBuffer());
  const fetchBinary = async (u) => {
    const buf = new Uint8Array(await rawFetch(u));
    const raw = u.endsWith(".gz") && buf[0] === 31 && buf[1] === 139 ? gunzipSync(buf) : buf;
    return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  };
  const manifestBytes = new Uint8Array(await rawFetch(`${root}/manifest.json`));
  let text = "";
  for (let i = 0; i < manifestBytes.length; i += 8192) text += String.fromCharCode(...manifestBytes.subarray(i, i + 8192));
  const manifest = JSON.parse(text);
  const [bin, bodyBuf] = await Promise.all([fetchBinary(`${root}/${manifest.shapes.file}`), fetchBinary(`${root}/${manifest.body.file}`)]);
  const bytes = new Uint8Array(bin);
  const N = manifest.vertexCount, sh = manifest.shapes;
  const base = new Float32Array(N * 3);
  for (let k = 0; k < 3; k++) {
    const q = unplane16(bytes, sh.baseOffset + k * N * 2, N, false);
    for (let i = 0; i < N; i++) base[i * 3 + k] = sh.baseMin[k] + q[i] * sh.baseScale[k];
  }
  const morphs = /* @__PURE__ */ new Map();
  for (const m of sh.morphs) {
    const idx = unplane16(bytes, m.offset, m.count, false);
    const d = new Int16Array(m.count * 3);
    let at = m.offset + m.count * 2;
    for (let k = 0; k < 3; k++) {
      const v = m.bits === 8 ? unplane8(bytes, at, m.count) : unplane16(bytes, at, m.count, true);
      at += m.count * (m.bits === 8 ? 1 : 2);
      for (let i = 0; i < m.count; i++) d[i * 3 + k] = v[i];
    }
    morphs.set(m.name, { idx, d, scale: m.scale });
  }
  const loadTexture = opts.loadTexture ?? webTextureLoader;
  const mobile = manifest.mobileTextures;
  const textureFormat = opts.textureFormat === "mobile" && mobile ? "mobile" : "webp";
  if (opts.textureFormat === "mobile" && !mobile) console.warn("humanforge: this asset package has no mobile texture pack (npm run build:mobile); using WebP");
  const mobileBase = (opts.mobileBaseUrl ?? mobile?.baseUrl ?? `${root}/${mobile?.dir ?? "mobile"}`).replace(/\/$/, "");
  const textureCache = /* @__PURE__ */ new Map();
  const resolveTexture = (key, tier, nativeSize) => {
    const entry = textureFormat === "mobile" ? mobile.files[key] : void 0;
    if (entry) {
      const px = Math.min(TIER_PX[tier], entry.max, nativeSize);
      return { url: `${mobileBase}/${key}_${tierFor(px)}.${entry.ext}`, size: px };
    }
    if (key.startsWith("skins/")) return tier === "2k" ? { url: `${root}/${key}_2k.webp`, size: manifest.textureSizes.skin2k } : { url: `${root}/${key}_1k.webp`, size: manifest.textureSizes.skin1k };
    return { url: `${root}/${key}.webp`, size: nativeSize };
  };
  const getTexture = (key, tier, nativeSize) => {
    const { url, size } = resolveTexture(key, tier, nativeSize);
    let t = textureCache.get(url);
    if (!t) {
      t = loadTexture(url, size).then((tex) => {
        tex.colorSpace = key.endsWith("_n") ? "" : SRGBColorSpace;
        tex.flipY = false;
        tex.needsUpdate = true;
        return tex;
      });
      textureCache.set(url, t);
      t.catch(() => textureCache.delete(url));
    }
    return t;
  };
  return {
    baseUrl: root,
    manifest,
    base,
    morphs,
    body: readGlb(bodyBuf),
    loadTexture,
    fetchBinary,
    proxyCache: /* @__PURE__ */ new Map(),
    textureCache,
    textureFormat,
    resolveTexture,
    getTexture
  };
}
var keyOf = (file) => file.replace(/\.(webp|png|jpe?g)$/, "");
var clamp01 = (v) => Math.min(1, Math.max(0, v));
function macroWeights(c) {
  const w = {};
  const g = clamp01(c.gender);
  w["macro/sexF"] = Math.max(0, 1 - 2 * g);
  w["macro/sexM"] = Math.max(0, 2 * g - 1);
  const split = (v, up, down) => {
    const x = clamp01(v);
    const [k, amt] = x >= 0.5 ? [up, 2 * x - 1] : [down, 1 - 2 * x];
    w[`macro/${k}F`] = (w[`macro/${k}F`] ?? 0) + amt * (1 - g);
    w[`macro/${k}M`] = (w[`macro/${k}M`] ?? 0) + amt * g;
  };
  split(c.muscle, "muscleUp", "muscleDown");
  split(c.weight, "weightUp", "weightDown");
  split(0.5 + (clamp01(c.height) - 0.5) * 0.36, "heightUp", "heightDown");
  split(c.proportions, "proportionsUp", "proportionsDown");
  split(c.cupSize, "cupUp", "cupDown");
  split(c.firmness, "firmUp", "firmDown");
  const years = 18 + 72 * clamp01(c.age);
  if (years < 25) {
    const t = (25 - years) / 7;
    w["macro/ageYoungF"] = t * (1 - g);
    w["macro/ageYoungM"] = t * g;
  } else {
    const t = (years - 25) / 65;
    w["macro/ageOldF"] = t * (1 - g);
    w["macro/ageOldM"] = t * g;
  }
  const rs = c.african + c.asian + c.caucasian || 1;
  for (const r of ["african", "asian", "caucasian"]) {
    const x = c[r] / rs;
    w[`macro/${r}F`] = x * (1 - g);
    w[`macro/${r}M`] = x * g;
  }
  return w;
}
function evaluateShape(pkg, c, out = new Float32Array(pkg.base.length)) {
  out.set(pkg.base);
  const add = (name, weight) => {
    const m = pkg.morphs.get(name);
    if (!m || Math.abs(weight) < 1e-4) return;
    const s = m.scale * weight;
    for (let i = 0; i < m.idx.length; i++) {
      const o = m.idx[i] * 3;
      out[o] += m.d[i * 3] * s;
      out[o + 1] += m.d[i * 3 + 1] * s;
      out[o + 2] += m.d[i * 3 + 2] * s;
    }
  };
  for (const [k, v] of Object.entries(macroWeights(c))) add(k, v);
  for (const s of DETAIL_SLIDERS) {
    const v = c.detail[s.id] ?? 0;
    if (v > 0) s.pos.forEach((t) => add(t, v));
    else if (v < 0) s.neg.forEach((t) => add(t, -v));
  }
  return out;
}
function morphDeltas(pkg, name) {
  const m = pkg.morphs.get(name);
  if (!m) return null;
  const d = new Float32Array(pkg.base.length);
  for (let i = 0; i < m.idx.length; i++) {
    const o = m.idx[i] * 3;
    d[o] = m.d[i * 3] * m.scale;
    d[o + 1] = m.d[i * 3 + 1] * m.scale;
    d[o + 2] = m.d[i * 3 + 2] * m.scale;
  }
  return d;
}
var tmpA = new Vector3();
var tmpB = new Vector3();
var tmpC = new Vector3();
var asU16 = (a) => a.array instanceof Uint16Array ? a.array : Uint16Array.from(a.array);
function geometryFrom(prim, joints, weights) {
  const g = new BufferGeometry();
  const n = prim.attributes.POSITION.array.length / 3;
  g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("uv", new BufferAttribute(toFloat(prim.attributes.TEXCOORD_0), 2));
  g.setAttribute("skinIndex", new BufferAttribute(asU16(prim.attributes[joints]), 4));
  g.setAttribute("skinWeight", new BufferAttribute(toFloat(prim.attributes[weights]), 4));
  g.setIndex(new BufferAttribute(prim.index, 1));
  if (prim.attributes.COLOR_0) g.setAttribute("color", new BufferAttribute(toFloat(prim.attributes.COLOR_0), prim.attributes.COLOR_0.itemSize));
  return g;
}
function seamPairs(refs, refw, offs) {
  const first = /* @__PURE__ */ new Map(), pairs = [];
  for (let i = 0; i < refs.length / 3; i++) {
    let k = "";
    for (let c = 0; c < 3; c++) k += `${refs[i * 3 + c]},${Math.round(refw[i * 3 + c] * 1e4)},${Math.round(offs[i * 3 + c] * 1e5)},`;
    const f = first.get(k);
    if (f === void 0) first.set(k, i);
    else pairs.push(i, f);
  }
  return Uint32Array.from(pairs);
}
function hairShading(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <map_fragment>",
      "#include <map_fragment>\n	diffuseColor.rgb *= mix(0.35, 1.0, smoothstep(0.05, 0.85, diffuseColor.a));"
    );
  };
  m.customProgramCacheKey = () => "humanforge-hair";
}
var HumanAvatar = class {
  constructor(pkg) {
    this.group = new Group();
    this.proxies = /* @__PURE__ */ new Map();
    this.config = { ...DEFAULT_HUMAN };
    this.version = 0;
    /** Texture tier; set before the first setConfig (changing it later reloads textures). */
    this.textureSize = "2k";
    /** Anisotropic filtering for textures (1 = off). Lower is cheaper on phones. */
    this.anisotropy = 4;
    /** Load clothing normal maps. Turn off for lighter mobile materials. */
    this.normalMaps = true;
    this.pkg = pkg;
    const geo = geometryFrom(pkg.body, "JOINTS_0", "WEIGHTS_0");
    this.mh = asU16(pkg.body.attributes._MH);
    this.fullIndex = pkg.body.index.slice();
    const bones = pkg.manifest.bones.map((b) => Object.assign(new Bone(), { name: b.name }));
    pkg.manifest.bones.forEach((b, i) => {
      if (b.parent >= 0) bones[b.parent].add(bones[i]);
    });
    this.skeleton = new Skeleton(bones);
    this.skinMat = new MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
    this.body = new SkinnedMesh(geo, this.skinMat);
    this.body.name = "body";
    this.body.frustumCulled = false;
    this.body.add(bones[0]);
    this.group.add(this.body);
    this.positions = new Float32Array(pkg.base.length);
    this.exprNames = Object.keys(pkg.manifest.expressions).filter((u) => pkg.morphs.has(`expr/${u}`));
    this.exprDeltas = this.exprNames.map((u) => morphDeltas(pkg, `expr/${u}`));
    this.attachMorphs(geo, (i, k) => this.mh[i] * 3 + k);
    this.body.updateMorphTargets();
    this.body.morphTargetDictionary = Object.fromEntries(this.exprNames.map((u, i) => [this.alias(u), i]));
  }
  get bones() {
    return this.skeleton.bones;
  }
  alias(unit) {
    return this.pkg.manifest.expressions[unit] ?? unit;
  }
  /** Expression morph attributes from full-shape deltas, either by direct lookup or via proxy refs. */
  attachMorphs(geo, lookup, refs) {
    const n = geo.getAttribute("position").count;
    geo.morphAttributes.position = this.exprDeltas.map((d) => {
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
        arr[i * 3 + k] = refs ? refs.w[i * 3] * d[refs.r[i * 3] * 3 + k] + refs.w[i * 3 + 1] * d[refs.r[i * 3 + 1] * 3 + k] + refs.w[i * 3 + 2] * d[refs.r[i * 3 + 2] * 3 + k] : d[lookup(i, k)];
      }
      return new BufferAttribute(arr, 3);
    });
    geo.morphTargetsRelative = true;
  }
  /** Apply a full or partial config. Loads any new hair/clothes/textures, then reshapes. */
  async setConfig(patch) {
    const prev = this.config;
    const c = this.config = { ...prev, ...patch, detail: { ...prev.detail, ...patch.detail ?? {} } };
    const v = ++this.version;
    const wanted = /* @__PURE__ */ new Map();
    wanted.set("eyes", "eyes-high-poly");
    if (c.eyebrows) wanted.set("eyebrows", `eyebrows-${c.eyebrows}`);
    if (c.eyelashes) wanted.set("eyelashes", `eyelashes-${c.eyelashes}`);
    wanted.set("teeth", "teeth-teeth_base");
    wanted.set("tongue", "tongue-tongue01");
    const meta = (id) => this.pkg.manifest.proxies.find((p) => p.kind === "clothes" && p.id === id);
    if (c.hair && !c.clothes.some((id) => meta(id)?.hidesHair)) wanted.set("hair", `hair-${c.hair}`);
    c.clothes.forEach((id) => wanted.set(`clothes:${id}`, `clothes-${id}`));
    const loads = [...wanted.entries()].map(async ([slot, id]) => {
      const cur = this.proxies.get(slot);
      if (cur && `${cur.meta.kind}-${cur.meta.id}` === id) return null;
      return [slot, await this.loadProxy(id)];
    });
    const sizes = this.pkg.manifest.textureSizes;
    const skin = this.texture(`skins/${c.skin}`, sizes.skin2k);
    const eyes = this.texture(`eyes/${c.eyes}`, sizes.eyes);
    const loaded = await Promise.all(loads);
    const [skinTex, eyeTex] = await Promise.all([skin, eyes]);
    if (v !== this.version) return;
    for (const slot of [...this.proxies.keys()]) if (!wanted.has(slot)) this.removeProxy(slot);
    for (const entry of loaded) {
      if (!entry || !entry[1]) continue;
      this.removeProxy(entry[0]);
      this.proxies.set(entry[0], entry[1]);
      this.group.add(entry[1].mesh);
      if (entry[1].soft) this.group.add(entry[1].soft);
    }
    if (this.skinMat.map !== skinTex) {
      if (!this.skinMat.map) this.skinMat.needsUpdate = true;
      this.skinMat.map = skinTex;
    }
    this.skinMat.color.set(c.skinTint);
    for (const [slot, p] of this.proxies) {
      const m = p.mesh.material;
      if (slot === "hair") {
        m.color.set(c.hairColor);
        p.soft?.material?.color.set(c.hairColor);
      }
      if (slot === "eyebrows") m.color.set(c.eyebrowColor);
      if (slot === "eyes" && m.map !== eyeTex) {
        if (!m.map) m.needsUpdate = true;
        m.map = eyeTex;
      }
      if (p.meta.kind === "clothes" && p.meta.tintable) m.color.set(c.garmentColors?.[clothingInfo(p.meta.id).slot] ?? p.meta.color ?? "#ffffff");
    }
    this.reshape();
  }
  getConfig() {
    return this.config;
  }
  /**
   * Re-apply textures after changing textureSize, anisotropy or normalMaps (meshes stay as they
   * are; already-loaded files come from the cache).
   */
  async reloadTextures() {
    const c = this.config, sizes = this.pkg.manifest.textureSizes;
    const v = this.version;
    const [skin, eyes] = await Promise.all([this.texture(`skins/${c.skin}`, sizes.skin2k), this.texture(`eyes/${c.eyes}`, sizes.eyes)]);
    const maps = await Promise.all([...this.proxies.values()].map(async (p) => [
      p,
      p.meta.texture ? await this.texture(keyOf(p.meta.texture), p.meta.textureSize) : null,
      p.meta.normalTexture && this.normalMaps ? await this.texture(keyOf(p.meta.normalTexture), 1024) : null
    ]));
    if (v !== this.version) return;
    this.skinMat.map = skin;
    for (const [p, map, normal] of maps) {
      for (const m of [p.mesh.material, p.soft?.material].filter(Boolean)) {
        const shaderChange = !!m.normalMap !== !!normal;
        if (p.meta.tileable) {
          for (const t of [map, normal]) if (t && t.wrapS !== RepeatWrapping) {
            t.wrapS = t.wrapT = RepeatWrapping;
            t.needsUpdate = true;
          }
        }
        if (p.meta.kind === "eyes") m.map = eyes;
        else if (map) m.map = map;
        m.normalMap = normal;
        if (shaderChange) m.needsUpdate = true;
      }
    }
  }
  /** Expression by ARKit-style name (e.g. 'jawOpen', 'mouthSmile') or MPFB unit name, weight 0..1. */
  setExpression(name, weight) {
    const unit = this.exprNames.findIndex((u) => u === name || this.alias(u) === name);
    if (unit < 0) return;
    for (const m of [this.body, ...[...this.proxies.values()].map((p) => p.mesh)]) {
      if (m.morphTargetInfluences && unit < m.morphTargetInfluences.length) m.morphTargetInfluences[unit] = weight;
    }
  }
  get expressionNames() {
    return this.exprNames.map((u) => this.alias(u));
  }
  /**
   * Show a mood ('joy', 'smiling', 'sad', 'angry', ...): resets every expression, then applies the mood's
   * blendshape preset scaled by `intensity` (0..1). `overrides` are extra ARKit weights that win per name.
   */
  setMood(mood, intensity = 1, overrides) {
    const w = moodBlendshapes(mood, intensity, overrides);
    for (const name of this.expressionNames) this.setExpression(name, w[name] ?? 0);
  }
  texture(key, nativeSize) {
    return this.pkg.getTexture(key, this.textureSize, nativeSize).then((tex) => {
      if (tex.anisotropy !== this.anisotropy) {
        tex.anisotropy = this.anisotropy;
        tex.needsUpdate = true;
      }
      return tex;
    });
  }
  async loadProxy(fullId) {
    const meta = this.pkg.manifest.proxies.find((p2) => `${p2.kind}-${p2.id}` === fullId);
    if (!meta) return null;
    let p = this.pkg.proxyCache.get(fullId);
    if (!p) {
      p = this.pkg.fetchBinary(`${this.pkg.baseUrl}/${meta.file}`).then(readGlb);
      this.pkg.proxyCache.set(fullId, p);
    }
    const [prim, map, normalMap] = await Promise.all([
      p,
      meta.texture ? this.texture(keyOf(meta.texture), meta.textureSize) : null,
      meta.normalTexture && this.normalMaps ? this.texture(keyOf(meta.normalTexture), 1024) : null
    ]);
    const geo = geometryFrom(prim, "_JOINTS", "_WEIGHTS");
    const refs = asU16(prim.attributes._REFS), refw = toFloat(prim.attributes._REFW), offs = toFloat(prim.attributes._OFFS);
    const mat = new MeshStandardMaterial({
      map,
      normalMap,
      metalness: 0,
      roughness: meta.roughness ?? (meta.kind === "eyes" ? 0.15 : meta.kind === "hair" ? 0.55 : 0.8),
      side: meta.doubleSided ? DoubleSide : FrontSide,
      vertexColors: !!geo.getAttribute("color")
    });
    if (meta.tileable) {
      for (const t of [map, normalMap]) if (t && t.wrapS !== RepeatWrapping) {
        t.wrapS = t.wrapT = RepeatWrapping;
        t.needsUpdate = true;
      }
    }
    let soft;
    if (meta.kind === "hair") {
      mat.alphaTest = 0.5;
      mat.alphaToCoverage = true;
      mat.side = DoubleSide;
      hairShading(mat);
      const tips = mat.clone();
      hairShading(tips);
      tips.alphaTest = 0.04;
      tips.alphaToCoverage = false;
      tips.transparent = true;
      tips.depthWrite = false;
      soft = new SkinnedMesh(geo, tips);
      soft.name = `${fullId}-tips`;
      soft.userData.softPass = true;
      soft.frustumCulled = false;
      soft.renderOrder = 3;
    } else if (meta.transparent) {
      mat.transparent = true;
      mat.depthWrite = false;
    }
    const mesh = new SkinnedMesh(geo, mat);
    mesh.name = fullId;
    mesh.frustumCulled = false;
    mesh.renderOrder = meta.transparent ? 2 + meta.zDepth / 100 : 0;
    if (["eyebrows", "eyelashes", "teeth", "tongue"].includes(meta.kind)) {
      this.attachMorphs(geo, () => 0, { r: refs, w: refw });
      mesh.updateMorphTargets();
      mesh.morphTargetDictionary = this.body.morphTargetDictionary;
      mesh.morphTargetInfluences = [...this.body.morphTargetInfluences ?? []];
    }
    const seams = meta.kind === "clothes" ? seamPairs(refs, refw, offs) : void 0;
    return { meta, mesh, soft, refs, refw, offs, seams: seams?.length ? seams : void 0 };
  }
  removeProxy(slot) {
    const p = this.proxies.get(slot);
    if (!p) return;
    this.group.remove(p.mesh);
    p.mesh.geometry.dispose();
    p.mesh.material.dispose();
    if (p.soft) {
      this.group.remove(p.soft);
      p.soft.material.dispose();
    }
    this.proxies.delete(slot);
  }
  /** CPU reshape: body, proxies, skeleton, faces hidden under clothes. */
  reshape() {
    const P = evaluateShape(this.pkg, this.config, this.positions);
    const man = this.pkg.manifest;
    let gy = 0;
    for (const i of man.groundVerts) gy += P[i * 3 + 1];
    gy /= man.groundVerts.length;
    for (let i = 1; i < P.length; i += 3) P[i] -= gy;
    const geo = this.body.geometry;
    const pos = geo.getAttribute("position");
    const mh = this.mh;
    for (let i = 0; i < mh.length; i++) pos.setXYZ(i, P[mh[i] * 3], P[mh[i] * 3 + 1], P[mh[i] * 3 + 2]);
    pos.needsUpdate = true;
    const hidden = new Uint8Array(man.vertexCount);
    for (const p of this.proxies.values()) p.meta.deleteVerts?.forEach(([a, b]) => hidden.fill(1, a, b + 1));
    const full = this.fullIndex;
    const kept = [];
    const nAcc = new Float32Array(P.length);
    for (let i = 0; i < full.length; i += 3) {
      const a = mh[full[i]], b = mh[full[i + 1]], c = mh[full[i + 2]];
      if (!(hidden[a] || hidden[b] || hidden[c])) kept.push(full[i], full[i + 1], full[i + 2]);
      tmpA.fromArray(P, a * 3);
      tmpB.fromArray(P, b * 3).sub(tmpA);
      tmpC.fromArray(P, c * 3).sub(tmpA);
      tmpB.cross(tmpC);
      for (const v of [a, b, c]) {
        nAcc[v * 3] += tmpB.x;
        nAcc[v * 3 + 1] += tmpB.y;
        nAcc[v * 3 + 2] += tmpB.z;
      }
    }
    geo.setIndex(kept);
    const nor = geo.getAttribute("normal");
    for (let i = 0; i < mh.length; i++) {
      tmpA.fromArray(nAcc, mh[i] * 3).normalize();
      nor.setXYZ(i, tmpA.x, tmpA.y, tmpA.z);
    }
    nor.needsUpdate = true;
    geo.computeBoundingSphere();
    for (const p of this.proxies.values()) {
      const s = p.meta.scale.map(([a, b, d], k) => Math.abs(P[a * 3 + k] - P[b * 3 + k]) / d);
      const g = p.mesh.geometry;
      const pp = g.getAttribute("position");
      const r = p.refs, w = p.refw, o = p.offs;
      for (let i = 0; i < pp.count; i++) {
        const a = r[i * 3] * 3, b = r[i * 3 + 1] * 3, c = r[i * 3 + 2] * 3;
        const wa = w[i * 3], wb = w[i * 3 + 1], wc = w[i * 3 + 2];
        pp.setXYZ(
          i,
          wa * P[a] + wb * P[b] + wc * P[c] + o[i * 3] * s[0],
          wa * P[a + 1] + wb * P[b + 1] + wc * P[c + 1] + o[i * 3 + 1] * s[1],
          wa * P[a + 2] + wb * P[b + 2] + wc * P[c + 2] + o[i * 3 + 2] * s[2]
        );
      }
      pp.needsUpdate = true;
      g.computeVertexNormals();
      if (p.seams) {
        const nn = g.getAttribute("normal"), q = p.seams;
        for (let i = 0; i < q.length; i += 2) {
          tmpA.fromBufferAttribute(nn, q[i]);
          tmpB.fromBufferAttribute(nn, q[i + 1]).add(tmpA);
          nn.setXYZ(q[i + 1], tmpB.x, tmpB.y, tmpB.z);
        }
        for (let i = q.length - 2; i >= 0; i -= 2) {
          tmpA.fromBufferAttribute(nn, q[i + 1]).normalize();
          nn.setXYZ(q[i + 1], tmpA.x, tmpA.y, tmpA.z);
          nn.setXYZ(q[i], tmpA.x, tmpA.y, tmpA.z);
        }
      }
      g.computeBoundingSphere();
    }
    const mean = (idx, out) => {
      out.set(0, 0, 0);
      for (const i of idx) {
        out.x += P[i * 3];
        out.y += P[i * 3 + 1];
        out.z += P[i * 3 + 2];
      }
      return out.divideScalar(idx.length);
    };
    const world = man.bones.map((b) => {
      const h = mean(b.head, new Vector3()), t = mean(b.tail, new Vector3());
      const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), t.sub(h).normalize());
      return new Matrix4().compose(h, q, new Vector3(1, 1, 1));
    });
    const bones = this.skeleton.bones;
    man.bones.forEach((b, i) => {
      const local = b.parent < 0 ? world[i].clone() : world[b.parent].clone().invert().multiply(world[i]);
      local.decompose(bones[i].position, bones[i].quaternion, bones[i].scale);
    });
    this.group.updateMatrixWorld(true);
    this.body.bind(this.skeleton);
    for (const p of this.proxies.values()) {
      p.mesh.bind(this.skeleton, this.body.bindMatrix);
      p.soft?.bind(this.skeleton, this.body.bindMatrix);
    }
  }
  /** Head height and total height (world space at rest), for camera framing. */
  metrics() {
    const head = this.skeleton.bones.find((b) => /Head$/.test(b.name));
    const hp = head ? head.getWorldPosition(new Vector3()) : new Vector3(0, 1.5, 0);
    this.body.geometry.computeBoundingBox();
    const box = this.body.geometry.boundingBox;
    return { headY: hp.y + 0.1, height: box.max.y };
  }
  dispose() {
    for (const k of [...this.proxies.keys()]) this.removeProxy(k);
    this.body.geometry.dispose();
    this.skinMat.dispose();
  }
};
export {
  DEFAULT_HUMAN,
  HUMAN_HAIR_COLORS,
  HUMAN_SKIN_TONES,
  HumanAvatar,
  evaluateShape,
  loadHumanPackage,
  skinBase,
  skinFor
};
