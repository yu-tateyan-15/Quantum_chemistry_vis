# 実装環境の推奨

作成日: 2026-04-24

## 結論

推奨は、Python の科学計算コアと TypeScript/WebGL フロントエンドを分ける構成。

```text
frontend: TypeScript + Vite + React + 3Dmol.js/Three.js
backend: Python 3.12 + NumPy/SciPy + FastAPI
quantum engines: PySCF first, Psi4 optional/offline
package env: conda/mamba, not system Python
```

最初の MVP は live な PySCF/Psi4 計算を使わず、解析式と小行列の計算だけで作る。

- 原子軌道: 水素型軌道の解析式
- 動径軌道関数: Laguerre 多項式
- 角度波動関数: spherical harmonics
- LCAO: 2x2 から数十次元程度の小行列
- Huckel: pi 電子系の隣接行列型モデル
- 簡単な汎函数: 教材用 toy LDA / simple density functional として分離

## なぜこの構成がよいか

### 1. 授業中のレスポンスが速い

量子数を変えた瞬間に 3D 表示、色、透明度、等値面、スライスを更新したい。
この部分は PySCF/Psi4 に投げず、Python/TypeScript 側の軽量計算で完結させるべき。

### 2. 科学計算と UI の責務が分かれる

Python は数式、行列、グリッド、検証に強い。
TypeScript/WebGL はインタラクション、3D 表示、ゲーム UI に強い。

この境界を分けると、あとで PySCF/Psi4 を追加しても UI を壊しにくい。

### 3. PySCF/Psi4 は教材の「事前計算」に向いている

リアルタイム授業中に SCF/DFT を走らせると、収束失敗、計算時間、環境差の問題が出る。
まずは事前計算した cube ファイルや JSON メタデータを読み込む構成にする。

## 推奨レイヤー

| レイヤー | 推奨技術 | 役割 |
| --- | --- | --- |
| UI | React + TypeScript | 操作パネル、ゲーム状態、教材モード |
| 3D 表示 | 3Dmol.js first, Three.js custom | 分子、cube、等値面、色、透明度 |
| 高度な体積可視化 | VTK.js optional | スライス、marching cubes、任意スカラー場 |
| API | FastAPI | Python 計算コアとの接続 |
| 科学計算 | NumPy + SciPy | 水素型 AO、球面調和関数、Laguerre、小行列 |
| 量子化学 | PySCF | Python-native な HF/DFT、cube 生成 |
| 量子化学 | Psi4 | 比較用、事前計算、講義用 notebook |
| 環境管理 | conda/mamba | PySCF/Psi4 のバイナリ依存を安定化 |

## MVP で実装すべきもの

### 原子軌道

- `n`, `l`, `m` の入力
- 許される量子数の自動判定
- `R_nl(r)` の 2D プロット
- `Y_l^m(theta, phi)` の角度依存
- `psi_nlm` の 3D 等値面
- `|psi|^2` 表示
- 位相を正負の色で表示
- 透明度、等値面、色、グリッド解像度の UI

### LCAO

- 2 つの AO の線形結合
- 係数スライダー
- 結合性/反結合性の切り替え
- overlap の概念表示
- 節面の増減表示

### Huckel

- 炭素 pi 系をグラフとして入力
- 隣接行列から Huckel 行列を作成
- 固有値と固有ベクトルを表示
- MO の節の数、占有、HOMO/LUMO を表示

### 簡単な汎函数

ここは用語を慎重に分ける。

- 教材用 toy functional: 密度を入れると局所エネルギー密度を返す簡単な関数
- 実用 DFT functional: PySCF/Psi4/Libxc 側に任せる

最初は toy LDA 的な表示にとどめる。
本物の DFT と混同しないよう、UI 上で明示的にラベルを出す。

## 避けるべき構成

### 1. 全部 Python GUI

Streamlit, Dash, Jupyter widgets だけでも試作は可能。
ただし、ゲーム性、滑らかな 3D 操作、配布性を考えると本命にはしにくい。

使うなら初期検証用。

### 2. 全部ブラウザ内 JavaScript

水素型 AO や Huckel だけなら可能。
しかし PySCF/Psi4 は現実的にブラウザ内では動かしにくい。

MVP の一部をブラウザ内計算に寄せるのはよいが、科学計算コアは Python に残す方が発展性が高い。

### 3. 授業中に live ab initio を標準にする

収束、計算時間、依存関係、CPU 差が教材体験を壊しやすい。
live 計算は instructor mode または事前計算ツールに限定する。

## 推奨する開発順

1. `backend` に Python パッケージを作る
2. 水素型 AO の数式と小行列モデルをテスト付きで実装する
3. `frontend` に Vite + React + TypeScript を作る
4. 3Dmol.js または Three.js で AO 等値面を表示する
5. UI で色、透明度、等値面、量子数、表示モードを変更できるようにする
6. Huckel と LCAO を追加する
7. PySCF で cube 生成 pipeline を追加する
8. Psi4 は必要になった時点で追加する

## ローカル環境への注意

現在の system Python は 3.13.2。
PySCF/Psi4 は conda 環境で Python 3.12 を切る方が安定しやすい。

推奨環境名:

```text
qm-lecture
```

想定パッケージ:

```text
python=3.12
numpy
scipy
fastapi
uvicorn
pydantic
pytest
pyscf
```

Psi4 は別環境でもよい。
PySCF と Psi4 を最初から同じ環境に詰め込むより、まず PySCF を安定させる。

## 公式資料

- PySCF install: https://pyscf.org/user/install.html
- PySCF cubegen: https://pyscf.org/_modules/pyscf/tools/cubegen.html
- Psi4 manual: https://psicode.org/psi4manual/master/index.html
- Psi4 cubeprop: https://psicode.org/psi4manual/master/cubeprop.html
- SciPy spherical harmonics: https://docs.scipy.org/doc/scipy/reference/generated/scipy.special.sph_harm_y.html
- SciPy associated Laguerre: https://docs.scipy.org/doc/scipy/reference/generated/scipy.special.assoc_laguerre.html
- 3Dmol.js docs: https://3dmol.org/doc/
- 3Dmol.js VolumeData: https://3dmol.csb.pitt.edu/doc/VolumeData.html
- Vite guide: https://vite.dev/guide/
- FastAPI first steps: https://fastapi.tiangolo.com/tutorial/first-steps/
