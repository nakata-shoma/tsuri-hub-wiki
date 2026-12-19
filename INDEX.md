# TSURI HUB Wiki 調査インデックス

TSURI HUB「釣りwikiページ」向けリサーチメモの一覧・進捗管理表。
各テーマの詳細ルールは[CLAUDE.md](CLAUDE.md)を参照。

<!-- TOC tocDepth:2..3 chapterDepth:2..6 -->

- [TSURI HUB Wiki 調査インデックス](#tsuri-hub-wiki-調査インデックス)
  - [1. ディレクトリ構成](#1-ディレクトリ構成)
  - [2. ステータス凡例](#2-ステータス凡例)
  - [3. manner(マナー・ルール)](#3-mannerマナールール)
  - [4. safety(安全・海の危険)](#4-safety安全海の危険)
  - [5. beginner(初心者ガイド)](#5-beginner初心者ガイド)
  - [6. location(釣り場・ストラクチャー)](#6-location釣り場ストラクチャー)
  - [7. tackle/tool(タックル・釣り道具)](#7-tackletoolタックル釣り道具)
  - [8. category(釣種)](#8-category釣種)
  - [9. technique(釣りテクニック)](#9-technique釣りテクニック)
  - [10. knot(ノット・結び方)](#10-knotノット結び方)
  - [11. ropework(ロープワーク)](#11-ropeworkロープワーク)
  - [12. cooking(魚の持ち帰り・下処理・料理)](#12-cooking魚の持ち帰り下処理料理)
  - [13. seasonal(季節・シーズナルカレンダー)](#13-seasonal季節シーズナルカレンダー)
  - [14. species(魚種図鑑)](#14-species魚種図鑑)
  - [15. glossary(用語集)](#15-glossary用語集)
  - [16. 運用メモ](#16-運用メモ)

<!-- /TOC -->

## 1. ディレクトリ構成
カテゴリ別にサブディレクトリを設け、ファイル名にはカテゴリ接頭辞を残す(例: `species/species_kuroudai.md`)。

```
10_tsuri_hub_wiki/
├── manner/manner_*.md
├── safety/safety_*.md
├── beginner/beginner_*.md
├── location/location_*.md
├── tackle/tackle_*.md
├── category/category_*.md
├── technique/technique_*.md
├── knot/knot_*.md
├── ropework/ropework_*.md
├── cooking/cooking_*.md
├── seasonal/seasonal_*.md
├── species/species_*.md
├── glossary/glossary_*.md
└── _templates/template_*.md
```

## 2. ステータス凡例
- 調査中
- 下書き
- 要出典確認
- 完了

## 3. manner(マナー・ルール)
特定水域の法令(遊漁券・禁漁区等、locationで扱う)ではない、全国共通の一般的なマナーを扱う。

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [manner/manner_trash.md](manner/manner_trash.md) | ゴミの持ち帰り | 下書き | 2026-09-16 |
| [manner/manner_parking_noise.md](manner/manner_parking_noise.md) | 駐車・騒音マナー | 下書き | 2026-08-25 |
| [manner/manner_distance.md](manner/manner_distance.md) | 他の釣り人との距離 | 下書き | 2026-09-14 |
| [manner/manner_spot_reservation.md](manner/manner_spot_reservation.md) | 場所取り | 下書き | 2026-09-14 |
| [manner/manner_komase.md](manner/manner_komase.md) | コマセ・撒き餌のマナー | 下書き | 2026-09-15 |
| [manner/manner_line_disposal.md](manner/manner_line_disposal.md) | 仕掛け・ラインの後始末 | 下書き | 2026-08-25 |
| [manner/manner_private_property.md](manner/manner_private_property.md) | 私有地・立入禁止エリアの扱い | 下書き | 2026-08-25 |
| [manner/manner_night_light.md](manner/manner_night_light.md) | 夜釣りの灯り・静穏マナー | 下書き | 2026-08-25 |
| [manner/manner_release.md](manner/manner_release.md) | 魚の取り扱い・リリースマナー | 下書き | 2026-08-25 |
| [manner/manner_sns.md](manner/manner_sns.md) | 釣果・場所のSNS投稿マナー | 下書き | 2026-08-25 |
| [manner/manner_gyokou.md](manner/manner_gyokou.md) | 漁港・地元関係者との関わり方 | 下書き | 2026-08-25 |
| [manner/manner_law.md](manner/manner_law.md) | 釣りに関わる法律の基礎知識 | 要出典確認 | 2026-08-25 |
| [manner/manner_greeting_others.md](manner/manner_greeting_others.md) | 他の釣り人へのあいさつ・干渉しない配慮 | 下書き | 2026-08-27 |
| [manner/manner_children_pets.md](manner/manner_children_pets.md) | 子供連れ・ペット同伴のマナー | 下書き | 2026-08-27 |
| [manner/manner_smoking.md](manner/manner_smoking.md) | 喫煙・吸い殻のマナー | 下書き | 2026-09-15 |
| [manner/manner_feeding_wildlife.md](manner/manner_feeding_wildlife.md) | 野鳥・野生動物への餌やり禁止 | 下書き | 2026-09-15 |
| [manner/manner_filming.md](manner/manner_filming.md) | 撮影・動画配信のマナー | 要出典確認 | 2026-08-27 |
| [manner/manner_drone.md](manner/manner_drone.md) | ドローン・水中ドローンのマナーと注意点 | 要出典確認 | 2026-08-27 |
| [manner/manner_multiple_rods.md](manner/manner_multiple_rods.md) | 複数竿・仕掛けの本数とスペース占有 | 要出典確認 | 2026-08-27 |
| [manner/manner_soft_lure_waste.md](manner/manner_soft_lure_waste.md) | ソフトルアー(ワーム)の欠片・マイクロプラスチック問題 | 下書き | 2026-08-27 |
| [manner/manner_lost_gear.md](manner/manner_lost_gear.md) | タックルの忘れ物・置き忘れ防止 | 下書き | 2026-08-27 |
| [manner/manner_walkway.md](manner/manner_walkway.md) | 通路の確保・道具を広げすぎない | 下書き | 2026-08-27 |


## 4. safety(安全・海の危険)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [safety/safety_kikenseibutu.md](safety/safety_kikenseibutu.md) | 危険生物 | 完了 | 2026-08-26 |
| [safety/safety_fall_into_water.md](safety/safety_fall_into_water.md) | 落水時の対応 | 完了 | 2026-08-26 |
| [safety/safety_heatstroke.md](safety/safety_heatstroke.md) | 熱中症対策 | 完了 | 2026-08-26 |
| [safety/safety_hypothermia.md](safety/safety_hypothermia.md) | 低体温症対策 | 完了 | 2026-08-26 |
| [safety/safety_weather_check.md](safety/safety_weather_check.md) | 気象・海象の確認と中止判断 | 完了 | 2026-08-26 |
| [safety/safety_contact.md](safety/safety_contact.md) | 単独行動を避ける・行き先を伝える・連絡手段の確保 | 完了 | 2026-08-26 |
| [safety/safety_lifejacket.md](safety/safety_lifejacket.md) | ライフジャケットの着用 | 完了 | 2026-08-26 |
| [safety/safety_footwear.md](safety/safety_footwear.md) | 足元の安全・滑り止めの靴 | 完了 | 2026-08-26 |
| [safety/safety_tetrapod.md](safety/safety_tetrapod.md) | 消波ブロック・立入禁止区域の危険 | 完了 | 2026-08-26 |
| [safety/safety_emergency_call.md](safety/safety_emergency_call.md) | 緊急通報(118番)と海難事故時の対応 | 完了 | 2026-08-26 |

## 5. beginner(初心者ガイド)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [beginner/beginner_start.md](beginner/beginner_start.md) | 釣りの始め方・最初に揃える道具 | 下書き | 2026-08-29 |
| [beginner/beginner_license.md](beginner/beginner_license.md) | 遊漁券の基礎知識 | 要出典確認 | 2026-08-29 |
| [beginner/beginner_tide_weather.md](beginner/beginner_tide_weather.md) | 潮汐・天気の読み方(実践ガイド) | 下書き | 2026-08-29 |
| [beginner/beginner_choose_style.md](beginner/beginner_choose_style.md) | 自分に合った釣り方(釣種)の選び方 | 下書き | 2026-08-29 |
| [beginner/beginner_first_trip.md](beginner/beginner_first_trip.md) | 初めての釣行の流れ・当日の準備 | 下書き | 2026-08-29 |

## 6. location(釣り場・ストラクチャー)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| (要選定) | - | - | - |

## 7. tackle/tool(タックル・釣り道具)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| tackle/tackle_rod.md | ロッド(竿) | 未着手 | - |
| tackle/tackle_reel.md | リール(スピニング/ベイト) | 未着手 | - |
| tackle/tackle_line.md | ライン(ナイロン/フロロ/PE) | 未着手 | - |
| tackle/tackle_maintenance.md | タックルのメンテナンス・お手入れ | 未着手 | - |

## 8. category(釣種)
DAIWAの釣りカテゴリ([https://www.daiwa.com/jp/fishingcategory/](https://www.daiwa.com/jp/fishingcategory/))を参考に、対象魚・タックル傾向・手順が異なる釣り方の分類を1記事1釣種でまとめる。個別の技術・コツは[9. technique(釣りテクニック)](#9-technique釣りテクニック)を参照。

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [category/category_sabiki.md](category/category_sabiki.md) | サビキ釣り | 下書き | 2026-10-29 |
| [category/category_ajing.md](category/category_ajing.md) | アジング | 下書き | 2026-10-29 |
| [category/category_eging.md](category/category_eging.md) | エギング | 下書き | 2026-10-29 |
| [category/category_offshore_jigging.md](category/category_offshore_jigging.md) | オフショアジギング | 下書き | 2026-10-29 |
| [category/category_bass.md](category/category_bass.md) | バス釣り(ブラックバス) | 下書き | 2026-10-29 |
| [category/category_trout_lure.md](category/category_trout_lure.md) | トラウトルアーフィッシング(管理釣り場) | 下書き | 2026-10-29 |
| [category/category_fly.md](category/category_fly.md) | フライフィッシング | 下書き | 2026-10-29 |
| [category/category_boat_tairaba.md](category/category_boat_tairaba.md) | タイラバ | 下書き | 2026-10-29 |
| [category/category_ukifukase.md](category/category_ukifukase.md) | ウキフカセ釣り | 下書き | 2026-10-29 |
| [category/category_kaijoutsuribori.md](category/category_kaijoutsuribori.md) | 海上釣堀 | 下書き | 2026-10-29 |
| [category/category_nageduri.md](category/category_nageduri.md) | 投げ釣り | 下書き | 2026-10-29 |
| [category/category_ayu_tomozuri.md](category/category_ayu_tomozuri.md) | 鮎の友釣り | 下書き | 2026-10-29 |
| [category/category_keiryu.md](category/category_keiryu.md) | 渓流釣り(エサ釣り・ミャク釣り) | 下書き | 2026-10-29 |
| [category/category_herabuna.md](category/category_herabuna.md) | へらぶな釣り | 下書き | 2026-10-29 |
| [category/category_wakasagi.md](category/category_wakasagi.md) | ワカサギ釣り | 下書き | 2026-10-29 |
| [category/category_tiprun.md](category/category_tiprun.md) | ティップランエギング | 下書き | 2026-10-29 |
| [category/category_light_jigging.md](category/category_light_jigging.md) | ライトジギング・スーパーライトジギング(SLJ) | 下書き | 2026-10-29 |
| [category/category_slow_jigging.md](category/category_slow_jigging.md) | スロージギング | 下書き | 2026-10-29 |
| [category/category_shore_jigging.md](category/category_shore_jigging.md) | ショアジギング | 下書き | 2026-10-29 |
| [category/category_seabass.md](category/category_seabass.md) | シーバスゲーム | 下書き | 2026-10-29 |
| [category/category_rockfish.md](category/category_rockfish.md) | ロックフィッシュゲーム | 下書き | 2026-10-29 |
| [category/category_mebaring.md](category/category_mebaring.md) | メバリング | 下書き | 2026-10-29 |
| [category/category_chinning.md](category/category_chinning.md) | チニング | 下書き | 2026-10-29 |

## 9. technique(釣りテクニック)
特定の釣種に限らない個別の技術・コツ(誘い方、アワセ方、ドラグ調整など)を扱う。対応する釣種は各記事から[8. category(釣種)](#8-category釣種)へリンクする。

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| (要選定) | - | - | - |

## 10. knot(ノット・結び方)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [knot/knot_clinch.md](knot/knot_clinch.md) | クリンチノット(シングル/ダブルクリンチノット) | 完了 | 2026-12-18 |
| [knot/knot_uni.md](knot/knot_uni.md) | ユニノット | 完了 | 2026-12-17 |
| [knot/knot_fg.md](knot/knot_fg.md) | FGノット | 完了 | 2026-12-18 |
| [knot/knot_sf.md](knot/knot_sf.md) | SFノット | 下書き | 2026-12-17 |
| [knot/knot_pr.md](knot/knot_pr.md) | PRノット | 完了 | 2026-12-18 |
| [knot/knot_palomar.md](knot/knot_palomar.md) | パロマーノット | 下書き | 2026-12-17 |
| [knot/knot_surgeon.md](knot/knot_surgeon.md) | サージェンスノット(ダブルサージェンスノット) | 下書き | 2026-12-17 |
| [knot/knot_blood.md](knot/knot_blood.md) | ブラッドノット(アメリカ結び) | 下書き | 2026-12-17 |
| [knot/knot_uchigake.md](knot/knot_uchigake.md) | 内掛け結び | 完了 | 2026-12-17 |
| [knot/knot_sotogake.md](knot/knot_sotogake.md) | 外掛け結び | 完了 | 2026-12-15 |
| [knot/knot_snell.md](knot/knot_snell.md) | スネル結び(フィンガーノット) | 下書き | 2026-12-17 |
| [knot/knot_chichiwa.md](knot/knot_chichiwa.md) | チチワ結び(投げ縄結び) | 完了 | 2026-12-17 |
| [knot/knot_figure8loop.md](knot/knot_figure8loop.md) | 8の字結び(エイトノットループ) | 完了 | 2026-12-16 |
| [knot/knot_perfectionloop.md](knot/knot_perfectionloop.md) | パーフェクションループ | 下書き | 2026-08-24 |
| [knot/knot_noname.md](knot/knot_noname.md) | ノーネームノット | 完了 | 2026-12-19 |
| [knot/knot_hangman.md](knot/knot_hangman.md) | ハングマンズノット(ブリンソンノット) | 下書き | 2026-12-17 |
| [knot/knot_densha.md](knot/knot_densha.md) | 電車結び | 完了 | 2026-12-17 |
| [knot/knot_arbor.md](knot/knot_arbor.md) | アーバーノット | 下書き | 2026-08-24 |
| [knot/knot_bimini.md](knot/knot_bimini.md) | ビミニツイスト | 下書き | 2026-08-24 |
| [knot/knot_spider.md](knot/knot_spider.md) | スパイダーヒッチ | 下書き | 2026-08-24 |

## 11. ropework(ロープワーク)
釣り糸ではなくロープの結び方・扱い方を扱う(船の係留・アンカー・荷物の固定など)。
釣り糸の結び方はknotで扱う。
本体側の`WikiFormConst.CATEGORY`に`ropework`を追加するまで、`import_wiki`は本カテゴリを取り込まない(未知のcategoryとしてスキップされる)。

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [ropework/ropework_moyai.md](ropework/ropework_moyai.md) | もやい結び(ボーラインノット) | 下書き | 2026-12-19 |
| [ropework/ropework_cleat.md](ropework/ropework_cleat.md) | クリート止め(クリートヒッチ) | 下書き | 2026-12-19 |
| [ropework/ropework_makimusubi.md](ropework/ropework_makimusubi.md) | 巻き結び(クローブヒッチ) | 下書き | 2026-12-19 |
| [ropework/ropework_futamusubi.md](ropework/ropework_futamusubi.md) | ひと結び・ふた結び(ハーフヒッチ・ツーハーフヒッチ、ラウンドターン&ツーハーフヒッチ) | 下書き | 2026-12-19 |
| [ropework/ropework_ikari.md](ropework/ropework_ikari.md) | いかり結び(アンカーベンド) | 下書き | 2026-12-19 |
| [ropework/ropework_tsunagi.md](ropework/ropework_tsunagi.md) | 一重つなぎ・二重つなぎ(シートベンド・ダブルシートベンド) | 下書き | 2026-12-19 |
| [ropework/ropework_honmusubi.md](ropework/ropework_honmusubi.md) | 本結び(リーフノット) | 下書き | 2026-12-19 |
| [ropework/ropework_figure8.md](ropework/ropework_figure8.md) | 8の字結び(エイトノット) | 下書き | 2026-12-19 |
| [ropework/ropework_nankin.md](ropework/ropework_nankin.md) | 南京結び(トラッカーズヒッチ) | 下書き | 2026-12-19 |
| [ropework/ropework_coil.md](ropework/ropework_coil.md) | ロープのまとめ方(コイル・棒結び) | 下書き | 2026-12-19 |

## 12. cooking(魚の持ち帰り・下処理・料理)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| (要選定) | - | - | - |

## 13. seasonal(季節・シーズナルカレンダー)
魚種横断で1ファイルに一本化する(エリア別・釣り方別には分割しない)。月ごとに主な対象魚を一覧化し、詳細はspecies_*.mdへリンクする。

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| seasonal/seasonal_calendar.md | 年間シーズナルカレンダー(魚種横断) | 未着手 | - |

## 14. species(魚種図鑑)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [species/species_aigo.md](species/species_aigo.md) | アイゴ | 下書き | 2026-08-21 |
| [species/species_ainame.md](species/species_ainame.md) | アイナメ | 要出典確認 | 2026-08-21 |
| [species/species_aobudai.md](species/species_aobudai.md) | アオブダイ | 下書き | 2026-08-21 |
| [species/species_akaei.md](species/species_akaei.md) | アカエイ | 要出典確認 | 2026-08-21 |
| [species/species_akashitabirame.md](species/species_akashitabirame.md) | アカシタビラメ | 要出典確認 | 2026-08-21 |
| [species/species_akamutsu.md](species/species_akamutsu.md) | アカムツ(ノドグロ) | 要出典確認 | 2026-08-21 |
| [species/species_aji.md](species/species_aji.md) | アジ(マアジ・ムロアジ等) | 要出典確認 | 2026-08-21 |
| [species/species_amago.md](species/species_amago.md) | アマゴ | 下書き | 2026-08-21 |
| [species/species_akaamadai.md](species/species_akaamadai.md) | アマダイ(アカアマダイ等) | 下書き | 2026-08-21 |
| [species/species_ayu.md](species/species_ayu.md) | アユ | 下書き | 2026-08-21 |
| [species/species_isaki.md](species/species_isaki.md) | イサキ | 要出典確認 | 2026-08-21 |
| [species/species_ishigakidai.md](species/species_ishigakidai.md) | イシガキダイ | 要出典確認 | 2026-08-21 |
| [species/species_ishidai.md](species/species_ishidai.md) | イシダイ | 要出典確認 | 2026-08-21 |
| [species/species_itou.md](species/species_itou.md) | イトウ | 要出典確認 | 2026-08-21 |
| [species/species_iwashi.md](species/species_iwashi.md) | イワシ(マイワシ・カタクチイワシ等) | 要出典確認 | 2026-08-21 |
| [species/species_iwana.md](species/species_iwana.md) | イワナ | 要出典確認 | 2026-08-21 |
| [species/species_ugui.md](species/species_ugui.md) | ウグイ | 要出典確認 | 2026-08-21 |
| [species/species_utsubo.md](species/species_utsubo.md) | ウツボ | 要出典確認 | 2026-08-21 |
| [species/species_unagi.md](species/species_unagi.md) | ウナギ | 要出典確認 | 2026-08-21 |
| [species/species_umazurahagi.md](species/species_umazurahagi.md) | ウマヅラハギ | 下書き | 2026-08-21 |
| [species/species_umitanago.md](species/species_umitanago.md) | ウミタナゴ | 要出典確認 | 2026-08-21 |
| [species/species_oikawa.md](species/species_oikawa.md) | オイカワ | 要出典確認 | 2026-08-21 |
| [species/species_oonibe.md](species/species_oonibe.md) | オオニベ | 要出典確認 | 2026-08-21 |
| [species/species_kasago.md](species/species_kasago.md) | カサゴ | 要出典確認 | 2026-08-21 |
| [species/species_katsuo.md](species/species_katsuo.md) | カツオ | 要出典確認 | 2026-08-21 |
| [species/species_kamasu.md](species/species_kamasu.md) | カマス(アカカマス等) | 要出典確認 | 2026-08-21 |
| [species/species_karei.md](species/species_karei.md) | カレイ(マコガレイ等) | 要出典確認 | 2026-08-21 |
| [species/species_kawahagi.md](species/species_kawahagi.md) | カワハギ | 下書き | 2026-08-21 |
| [species/species_kawamutsu.md](species/species_kawamutsu.md) | カワムツ | 要出典確認 | 2026-08-21 |
| [species/species_kanpachi.md](species/species_kanpachi.md) | カンパチ | 要出典確認 | 2026-08-21 |
| [species/species_kibinago.md](species/species_kibinago.md) | キビナゴ | 下書き | 2026-08-21 |
| [species/species_kyuusen.md](species/species_kyuusen.md) | キュウセン(ベラ) | 要出典確認 | 2026-08-21 |
| [species/species_kinmedai.md](species/species_kinmedai.md) | キンメダイ | 下書き | 2026-08-21 |
| [species/species_kusafugu.md](species/species_kusafugu.md) | クサフグ | 要出典確認 | 2026-08-21 |
| [species/species_kurosagi.md](species/species_kurosagi.md) | クロサギ | 下書き | 2026-08-21 |
| [species/species_kuroudai.md](species/species_kuroudai.md) | クロダイ(チヌ) | 下書き | 2026-08-21 |
| [species/species_kuromaguro.md](species/species_kuromaguro.md) | クロマグロ | 要出典確認 | 2026-08-21 |
| [species/species_koi.md](species/species_koi.md) | コイ | 下書き | 2026-08-21 |
| [species/species_kokuchibasu.md](species/species_kokuchibasu.md) | コクチバス | 要出典確認 | 2026-08-21 |
| [species/species_koshoudai.md](species/species_koshoudai.md) | コショウダイ | 下書き | 2026-08-21 |
| [species/species_kotohiki.md](species/species_kotohiki.md) | コトヒキ | 要出典確認 | 2026-08-21 |
| [species/species_konoshiro.md](species/species_konoshiro.md) | コノシロ | 要出典確認 | 2026-08-21 |
| [species/species_kobudai.md](species/species_kobudai.md) | コブダイ(カンダイ) | 要出典確認 | 2026-08-21 |
| [species/species_sakuramasu.md](species/species_sakuramasu.md) | サクラマス | 下書き | 2026-08-21 |
| [species/species_sappa.md](species/species_sappa.md) | サッパ | 要出典確認 | 2026-08-21 |
| [species/species_saba.md](species/species_saba.md) | サバ(マサバ・ゴマサバ等) | 下書き | 2026-08-21 |
| [species/species_sayori.md](species/species_sayori.md) | サヨリ | 下書き | 2026-08-21 |
| [species/species_sawara.md](species/species_sawara.md) | サワラ | 要出典確認 | 2026-08-21 |
| [species/species_sanma.md](species/species_sanma.md) | サンマ | 要出典確認 | 2026-08-21 |
| [species/species_seabass.md](species/species_seabass.md) | シーバス(スズキ) | 要出典確認 | 2026-08-21 |
| [species/species_shiira.md](species/species_shiira.md) | シイラ | 下書き | 2026-08-21 |
| [species/species_shirogisu.md](species/species_shirogisu.md) | シロギス | 要出典確認 | 2026-08-21 |
| [species/species_shiroguchi.md](species/species_shiroguchi.md) | シログチ(イシモチ) | 要出典確認 | 2026-08-21 |
| [species/species_soi.md](species/species_soi.md) | ソイ | 要出典確認 | 2026-08-21 |
| [species/species_soudagatsuo.md](species/species_soudagatsuo.md) | ソウダガツオ | 要出典確認 | 2026-08-21 |
| [species/species_tai.md](species/species_tai.md) | タイ(マダイ等) | 要出典確認 | 2026-08-21 |
| [species/species_takanohadai.md](species/species_takanohadai.md) | タカノハダイ | 要出典確認 | 2026-08-21 |
| [species/species_takabe.md](species/species_takabe.md) | タカベ | 要出典確認 | 2026-08-21 |
| [species/species_tachiuo.md](species/species_tachiuo.md) | タチウオ | 要出典確認 | 2026-08-21 |
| [species/species_tanago.md](species/species_tanago.md) | タナゴ(タイリクバラタナゴ等) | 要出典確認 | 2026-08-21 |
| [species/species_tara.md](species/species_tara.md) | タラ(マダラ・スケトウダラ) | 要出典確認 | 2026-08-21 |
| [species/species_datsu.md](species/species_datsu.md) | ダツ | 下書き | 2026-08-21 |
| [species/species_tobiuo.md](species/species_tobiuo.md) | トビウオ | 要出典確認 | 2026-08-21 |
| [species/species_torafugu.md](species/species_torafugu.md) | トラフグ | 要出典確認 | 2026-08-21 |
| [species/species_dojou.md](species/species_dojou.md) | ドジョウ | 要出典確認 | 2026-08-21 |
| [species/species_donko.md](species/species_donko.md) | ドンコ | 要出典確認 | 2026-08-21 |
| [species/species_namazu.md](species/species_namazu.md) | ナマズ(マナマズ) | 要出典確認 | 2026-08-21 |
| [species/species_nigoi.md](species/species_nigoi.md) | ニゴイ | 要出典確認 | 2026-08-21 |
| [species/species_nizadai.md](species/species_nizadai.md) | ニザダイ | 要出典確認 | 2026-08-21 |
| [species/species_nijimasu.md](species/species_nijimasu.md) | ニジマス | 要出典確認 | 2026-08-21 |
| [species/species_nenbutsudai.md](species/species_nenbutsudai.md) | ネンブツダイ | 下書き | 2026-08-21 |
| [species/species_hasu.md](species/species_hasu.md) | ハス | 要出典確認 | 2026-08-21 |
| [species/species_haze.md](species/species_haze.md) | ハゼ | 要出典確認 | 2026-08-21 |
| [species/species_hata.md](species/species_hata.md) | ハタ | 要出典確認 | 2026-08-21 |
| [species/species_hiraaji.md](species/species_hiraaji.md) | ヒラアジ(カイワリ) | 要出典確認 | 2026-08-21 |
| [species/species_hiramasa.md](species/species_hiramasa.md) | ヒラマサ | 要出典確認 | 2026-08-21 |
| [species/species_hirame.md](species/species_hirame.md) | ヒラメ | 要出典確認 | 2026-08-21 |
| [species/species_fuefukidai.md](species/species_fuefukidai.md) | フエフキダイ | 下書き | 2026-08-21 |
| [species/species_fuedai.md](species/species_fuedai.md) | フエダイ | 要出典確認 | 2026-08-21 |
| [species/species_funa.md](species/species_funa.md) | フナ(ギンブナ・キンブナ等) | 要出典確認 | 2026-08-21 |
| [species/species_budai.md](species/species_budai.md) | ブダイ | 要出典確認 | 2026-08-21 |
| [species/species_blackbass.md](species/species_blackbass.md) | ブラックバス | 要出典確認 | 2026-08-21 |
| [species/species_buri.md](species/species_buri.md) | ブリ | 要出典確認 | 2026-08-21 |
| [species/species_bluegill.md](species/species_bluegill.md) | ブルーギル | 要出典確認 | 2026-08-21 |
| [species/species_herabuna.md](species/species_herabuna.md) | ヘラブナ | 下書き | 2026-08-21 |
| [species/species_houbou.md](species/species_houbou.md) | ホウボウ | 下書き | 2026-08-21 |
| [species/species_hokke.md](species/species_hokke.md) | ホッケ | 要出典確認 | 2026-08-21 |
| [species/species_bora.md](species/species_bora.md) | ボラ | 要出典確認 | 2026-08-21 |
| [species/species_maanago.md](species/species_maanago.md) | マアナゴ | 下書き | 2026-08-21 |
| [species/species_magochi.md](species/species_magochi.md) | マゴチ | 要出典確認 | 2026-08-21 |
| [species/species_matoudai.md](species/species_matoudai.md) | マトウダイ | 要出典確認 | 2026-08-21 |
| [species/species_mutsu.md](species/species_mutsu.md) | ムツ | 要出典確認 | 2026-08-21 |
| [species/species_megochi.md](species/species_megochi.md) | メゴチ | 要出典確認 | 2026-08-21 |
| [species/species_mejina.md](species/species_mejina.md) | メジナ | 要出典確認 | 2026-08-21 |
| [species/species_mebaru.md](species/species_mebaru.md) | メバル | 要出典確認 | 2026-08-21 |
| [species/species_moroko.md](species/species_moroko.md) | モロコ(ホンモロコ) | 要出典確認 | 2026-08-21 |
| [species/species_yamame.md](species/species_yamame.md) | ヤマメ | 下書き | 2026-08-21 |
| [species/species_raigyo.md](species/species_raigyo.md) | ライギョ(カムルチー) | 要出典確認 | 2026-08-21 |
| [species/species_rouninaji.md](species/species_rouninaji.md) | ロウニンアジ(GT) | 要出典確認 | 2026-08-21 |
| [species/species_wakasagi.md](species/species_wakasagi.md) | ワカサギ | 要出典確認 | 2026-08-21 |
| [species/species_aodai.md](species/species_aodai.md) | アオダイ | 下書き | 2026-08-25 |
| [species/species_akahata.md](species/species_akahata.md) | アカハタ | 下書き | 2026-08-25 |
| [species/species_akayagara.md](species/species_akayagara.md) | アカヤガラ | 下書き | 2026-08-25 |
| [species/species_akoudai.md](species/species_akoudai.md) | アコウダイ | 下書き | 2026-08-25 |
| [species/species_aburahaya.md](species/species_aburahaya.md) | アブラハヤ | 下書き | 2026-08-25 |
| [species/species_aburabouzu.md](species/species_aburabouzu.md) | アブラボウズ | 下書き | 2026-08-25 |
| [species/species_amemasu.md](species/species_amemasu.md) | アメマス | 下書き | 2026-08-25 |
| [species/species_isegoi.md](species/species_isegoi.md) | イセゴイ | 下書き | 2026-08-25 |
| [species/species_itoyoridai.md](species/species_itoyoridai.md) | イトヨリダイ | 下書き | 2026-08-25 |
| [species/species_oomonhata.md](species/species_oomonhata.md) | オオモンハタ | 下書き | 2026-08-25 |
| [species/species_okiaji.md](species/species_okiaji.md) | オキアジ | 要出典確認 | 2026-08-25 |
| [species/species_oshorokoma.md](species/species_oshorokoma.md) | オショロコマ | 下書き | 2026-08-25 |
| [species/species_onikasago.md](species/species_onikasago.md) | オニカサゴ | 要出典確認 | 2026-08-25 |
| [species/species_kajika.md](species/species_kajika.md) | カジカ | 要出典確認 | 2026-08-25 |
| [species/species_kasumiaji.md](species/species_kasumiaji.md) | カスミアジ | 要出典確認 | 2026-08-25 |
| [species/species_kijihata.md](species/species_kijihata.md) | キジハタ(アコウ) | 下書き | 2026-08-25 |
| [species/species_kidai.md](species/species_kidai.md) | キダイ(レンコダイ) | 下書き | 2026-08-25 |
| [species/species_kibire.md](species/species_kibire.md) | キビレ(キチヌ) | 下書き | 2026-08-25 |
| [species/species_gingameaji.md](species/species_gingameaji.md) | ギンガメアジ | 要出典確認 | 2026-08-25 |
| [species/species_ginpo.md](species/species_ginpo.md) | ギンポ | 下書き | 2026-08-25 |
| [species/species_kihadamaguro.md](species/species_kihadamaguro.md) | キハダマグロ | 下書き | 2026-08-25 |
| [species/species_kintokidai.md](species/species_kintokidai.md) | キントキダイ | 要出典確認 | 2026-08-25 |
| [species/species_kue.md](species/species_kue.md) | クエ | 下書き | 2026-08-25 |
| [species/species_kuroanago.md](species/species_kuroanago.md) | クロアナゴ | 下書き | 2026-08-25 |
| [species/species_kuroshibikamasu.md](species/species_kuroshibikamasu.md) | クロシビカマス | 下書き | 2026-08-25 |
| [species/species_korodai.md](species/species_korodai.md) | コロダイ | 下書き | 2026-08-25 |
| [species/species_shimaaji.md](species/species_shimaaji.md) | シマアジ | 下書き | 2026-08-25 |
| [species/species_shimaisaki.md](species/species_shimaisaki.md) | シマイサキ | 要出典確認 | 2026-08-25 |
| [species/species_shousaifugu.md](species/species_shousaifugu.md) | ショウサイフグ | 要出典確認 | 2026-08-25 |
| [species/species_suma.md](species/species_suma.md) | スマ(ヤイト) | 下書き | 2026-08-25 |
| [species/species_sougyo.md](species/species_sougyo.md) | ソウギョ | 下書き | 2026-08-25 |
| [species/species_takasago.md](species/species_takasago.md) | タカサゴ(グルクン) | 下書き | 2026-08-25 |
| [species/species_chidai.md](species/species_chidai.md) | チダイ | 下書き | 2026-08-25 |
| [species/species_teppouuo.md](species/species_teppouuo.md) | テッポウウオ | 要出典確認 | 2026-08-25 |
| [species/species_tobihaze.md](species/species_tobihaze.md) | トビハゼ | 下書き | 2026-08-25 |
| [species/species_dochizame.md](species/species_dochizame.md) | ドチザメ | 下書き | 2026-08-25 |
| [species/species_nibe.md](species/species_nibe.md) | ニベ | 下書き | 2026-08-25 |
| [species/species_hakuren.md](species/species_hakuren.md) | ハクレン | 要出典確認 | 2026-08-25 |
| [species/species_hiiragi.md](species/species_hiiragi.md) | ヒイラギ | 下書き | 2026-08-25 |
| [species/species_himeji.md](species/species_himeji.md) | ヒメジ | 下書き | 2026-08-25 |
| [species/species_hirasuzuki.md](species/species_hirasuzuki.md) | ヒラスズキ | 下書き | 2026-08-25 |
| [species/species_binnaga.md](species/species_binnaga.md) | ビンナガ(トンボ) | 下書き | 2026-08-25 |
| [species/species_biwamasu.md](species/species_biwamasu.md) | ビワマス | 下書き | 2026-08-25 |
| [species/species_browntrout.md](species/species_browntrout.md) | ブラウントラウト | 下書き | 2026-08-25 |
| [species/species_hedai.md](species/species_hedai.md) | ヘダイ | 下書き | 2026-08-25 |
| [species/species_hoshigarei.md](species/species_hoshigarei.md) | ホシガレイ | 下書き | 2026-08-25 |
| [species/species_makajiki.md](species/species_makajiki.md) | マカジキ | 下書き | 2026-08-25 |
| [species/species_mahata.md](species/species_mahata.md) | マハタ | 下書き | 2026-08-25 |
| [species/species_mafugu.md](species/species_mafugu.md) | マフグ | 要出典確認 | 2026-08-25 |
| [species/species_medai.md](species/species_medai.md) | メダイ | 要出典確認 | 2026-08-25 

## 15. glossary(用語集)

| ファイル名 | トピック | ステータス | 更新日 |
|---|---|---|---|
| [glossary/glossary_tana.md](glossary/glossary_tana.md) | タナ | 完了 | 2026-08-23 |
| [glossary/glossary_shiome.md](glossary/glossary_shiome.md) | 潮目 | 完了 | 2026-08-20 |
| [glossary/glossary_jiai.md](glossary/glossary_jiai.md) | 時合 | 完了 | 2026-08-20 |
| [glossary/glossary_atari.md](glossary/glossary_atari.md) | アタリ | 完了 | 2026-08-24 |
| [glossary/glossary_shikake.md](glossary/glossary_shikake.md) | 仕掛け | 完了 | 2026-08-20 |
| [glossary/glossary_mazume.md](glossary/glossary_mazume.md) | マズメ(朝マズメ・夕マズメ) | 完了 | 2026-08-20 |
| [glossary/glossary_gedou.md](glossary/glossary_gedou.md) | 外道 | 完了 | 2026-08-20 |
| [glossary/glossary_bouzu.md](glossary/glossary_bouzu.md) | ボウズ(坊主) | 完了 | 2026-08-24 |
| [glossary/glossary_shaku.md](glossary/glossary_shaku.md) | 尺 | 完了 | 2026-08-20 |
| [glossary/glossary_shiomawari.md](glossary/glossary_shiomawari.md) | 潮回り(大潮・小潮) | 完了 | 2026-08-20 |
| [glossary/glossary_leader.md](glossary/glossary_leader.md) | リーダー(ショックリーダー) | 完了 | 2026-08-20 |
| [glossary/glossary_negakari.md](glossary/glossary_negakari.md) | 根掛かり | 完了 | 2026-08-20 |
| [glossary/glossary_sarashi.md](glossary/glossary_sarashi.md) | サラシ | 完了 | 2026-08-20 |
| [glossary/glossary_nabura.md](glossary/glossary_nabura.md) | ナブラ | 完了 | 2026-08-20 |
| [glossary/glossary_esatori.md](glossary/glossary_esatori.md) | エサ取り | 完了 | 2026-08-20 |
| [glossary/glossary_awase.md](glossary/glossary_awase.md) | 合わせ(アワセ) | 下書き | 2026-08-21 |
| [glossary/glossary_sasoi.md](glossary/glossary_sasoi.md) | 誘い | 完了 | 2026-08-21 |
| [glossary/glossary_kuishibui.md](glossary/glossary_kuishibui.md) | 食い渋り | 完了 | 2026-08-25 |
| [glossary/glossary_mikiri.md](glossary/glossary_mikiri.md) | 見切り(見切られる) | 完了 | 2026-08-21 |
| [glossary/glossary_ikka.md](glossary/glossary_ikka.md) | 一荷 | 完了 | 2026-08-21 |
| [glossary/glossary_komase.md](glossary/glossary_komase.md) | コマセ | 完了 | 2026-08-21 |
| [glossary/glossary_drag.md](glossary/glossary_drag.md) | ドラグ | 完了 | 2026-08-21 |
| [glossary/glossary_tamoami.md](glossary/glossary_tamoami.md) | タモ網(玉網) | 完了 | 2026-08-21 |
| [glossary/glossary_kiwa.md](glossary/glossary_kiwa.md) | 際(きわ) | 完了 | 2026-08-21 |
| [glossary/glossary_structure.md](glossary/glossary_structure.md) | ストラクチャー | 完了 | 2026-08-21 |
| [glossary/glossary_michiito.md](glossary/glossary_michiito.md) | 道糸 | 完了 | 2026-08-21 |
| [glossary/glossary_harisu.md](glossary/glossary_harisu.md) | ハリス | 完了 | 2026-08-21 |
| [glossary/glossary_omori.md](glossary/glossary_omori.md) | オモリ(重り) | 完了 | 2026-08-21 |
| [glossary/glossary_tenbin.md](glossary/glossary_tenbin.md) | 天秤 | 完了 | 2026-08-21 |
| [glossary/glossary_uki.md](glossary/glossary_uki.md) | ウキ | 完了 | 2026-08-21 |
| [glossary/glossary_hari.md](glossary/glossary_hari.md) | 針(ハリ) | 完了 | 2026-08-21 |
| [glossary/glossary_jig.md](glossary/glossary_jig.md) | ジグ | 完了 | 2026-08-21 |
| [glossary/glossary_cast.md](glossary/glossary_cast.md) | キャスト(キャスティング) | 完了 | 2026-08-24 |
| [glossary/glossary_retrieve.md](glossary/glossary_retrieve.md) | リトリーブ(ただ巻き) | 完了 | 2026-08-21 |
| [glossary/glossary_fall.md](glossary/glossary_fall.md) | フォール | 完了 | 2026-08-21 |
| [glossary/glossary_bottom.md](glossary/glossary_bottom.md) | ボトム | 完了 | 2026-08-24 |
| [glossary/glossary_range.md](glossary/glossary_range.md) | レンジ | 完了 | 2026-08-21 |
| [glossary/glossary_hit.md](glossary/glossary_hit.md) | ヒット | 完了 | 2026-08-21 |
| [glossary/glossary_barasu.md](glossary/glossary_barasu.md) | バラす(バラシ) | 完了 | 2026-08-24 |
| [glossary/glossary_tsunuke.md](glossary/glossary_tsunuke.md) | ツ抜け | 完了 | 2026-08-21 |
| [glossary/glossary_honmei.md](glossary/glossary_honmei.md) | 本命 | 完了 | 2026-08-21 |
| [glossary/glossary_kata.md](glossary/glossary_kata.md) | 型(良型) | 完了 | 2026-08-21 |
| [glossary/glossary_kazuduri.md](glossary/glossary_kazuduri.md) | 数釣り | 完了 | 2026-08-21 |
| [glossary/glossary_shiodoshi.md](glossary/glossary_shiodoshi.md) | 潮通し | 完了 | 2026-08-21 |
| [glossary/glossary_nimaijio.md](glossary/glossary_nimaijio.md) | 二枚潮 | 完了 | 2026-08-21 |
| [glossary/glossary_rod.md](glossary/glossary_rod.md) | ロッド(竿) | 完了 | 2026-08-21 |
| [glossary/glossary_reel.md](glossary/glossary_reel.md) | スピニングリール・ベイトリール | 完了 | 2026-08-21 |
| [glossary/glossary_line_types.md](glossary/glossary_line_types.md) | ナイロン・フロロ・PEライン | 完了 | 2026-08-25 |
| [glossary/glossary_sarukan.md](glossary/glossary_sarukan.md) | サルカン(スイベル) | 完了 | 2026-08-25 |
| [glossary/glossary_snap.md](glossary/glossary_snap.md) | スナップ | 完了 | 2026-08-25 |
| [glossary/glossary_cushiongom.md](glossary/glossary_cushiongom.md) | クッションゴム | 完了 | 2026-08-24 |
| [glossary/glossary_shimoridama.md](glossary/glossary_shimoridama.md) | シモリ玉 | 完了 | 2026-08-24 |
| [glossary/glossary_edasu.md](glossary/glossary_edasu.md) | エダス(枝ス) | 完了 | 2026-08-24 |
| [glossary/glossary_gousuu.md](glossary/glossary_gousuu.md) | 号数 | 完了 | 2026-08-21 |
| [glossary/glossary_guide.md](glossary/glossary_guide.md) | ガイド | 完了 | 2026-08-21 |
| [glossary/glossary_polarized.md](glossary/glossary_polarized.md) | 偏光サングラス | 完了 | 2026-08-21 |
| [glossary/glossary_gyotan.md](glossary/glossary_gyotan.md) | 魚探(魚群探知機) | 完了 | 2026-08-21 |
| [glossary/glossary_tsukeesa.md](glossary/glossary_tsukeesa.md) | 付け餌 | 完了 | 2026-08-21 |
| [glossary/glossary_okiami.md](glossary/glossary_okiami.md) | オキアミ | 完了 | 2026-08-21 |
| [glossary/glossary_amiebi.md](glossary/glossary_amiebi.md) | アミエビ | 完了 | 2026-08-23 |
| [glossary/glossary_haigouesa.md](glossary/glossary_haigouesa.md) | 配合餌 | 完了 | 2026-08-21 |
| [glossary/glossary_nagi.md](glossary/glossary_nagi.md) | 凪(なぎ)・ベタ凪 | 完了 | 2026-08-21 |
| [glossary/glossary_shike.md](glossary/glossary_shike.md) | 時化(しけ) | 完了 | 2026-08-21 |
| [glossary/glossary_uneri.md](glossary/glossary_uneri.md) | うねり | 完了 | 2026-08-21 |
| [glossary/glossary_sumishio.md](glossary/glossary_sumishio.md) | 澄み潮 | 完了 | 2026-08-21 |
| [glossary/glossary_nigorishio.md](glossary/glossary_nigorishio.md) | 濁り潮 | 完了 | 2026-08-21 |
| [glossary/glossary_sasanigori.md](glossary/glossary_sasanigori.md) | 笹濁り | 完了 | 2026-08-21 |
| [glossary/glossary_kancho.md](glossary/glossary_kancho.md) | 干潮 | 完了 | 2026-08-21 |
| [glossary/glossary_mancho.md](glossary/glossary_mancho.md) | 満潮 | 完了 | 2026-08-21 |
| [glossary/glossary_shiodomari.md](glossary/glossary_shiodomari.md) | 潮止まり・潮位 | 完了 | 2026-08-21 |
| [glossary/glossary_baitfish.md](glossary/glossary_baitfish.md) | ベイトフィッシュ | 完了 | 2026-08-24 |
| [glossary/glossary_kaiyugyo.md](glossary/glossary_kaiyugyo.md) | 回遊魚 | 完了 | 2026-08-21 |
| [glossary/glossary_itsuki.md](glossary/glossary_itsuki.md) | 居着き | 完了 | 2026-08-24 |
| [glossary/glossary_nezakana.md](glossary/glossary_nezakana.md) | 根魚 | 完了 | 2026-08-24 |
| [glossary/glossary_nokkomi.md](glossary/glossary_nokkomi.md) | 乗っ込み | 完了 | 2026-08-21 |
| [glossary/glossary_aragui.md](glossary/glossary_aragui.md) | 荒食い | 完了 | 2026-08-23 |
| [glossary/glossary_teibo.md](glossary/glossary_teibo.md) | 堤防(波止) | 完了 | 2026-08-21 |
| [glossary/glossary_tetora.md](glossary/glossary_tetora.md) | テトラポッド・捨て石 | 完了 | 2026-08-21 |
| [glossary/glossary_jouyatou.md](glossary/glossary_jouyatou.md) | 常夜灯 | 完了 | 2026-08-21 |
| [glossary/glossary_kakou.md](glossary/glossary_kakou.md) | 河口 | 完了 | 2026-08-21 |
| [glossary/glossary_kisuiiki.md](glossary/glossary_kisuiiki.md) | 汽水域 | 完了 | 2026-08-21 |
| [glossary/glossary_break.md](glossary/glossary_break.md) | ブレイク(カケアガリ) | 完了 | 2026-08-24 |
| [glossary/glossary_moba.md](glossary/glossary_moba.md) | 藻場 | 完了 | 2026-08-21 |
| [glossary/glossary_ikejime.md](glossary/glossary_ikejime.md) | 活け締め・血抜き | 完了 | 2026-08-21 |
| [glossary/glossary_shinkeijime.md](glossary/glossary_shinkeijime.md) | 神経締め | 完了 | 2026-08-21 |
| [glossary/glossary_coolerbox.md](glossary/glossary_coolerbox.md) | クーラーボックス | 完了 | 2026-08-24 |
| [glossary/glossary_nyukon.md](glossary/glossary_nyukon.md) | 入魂 | 完了 | 2026-08-21 |
| [glossary/glossary_omatsuri.md](glossary/glossary_omatsuri.md) | おまつり | 完了 | 2026-08-21 |
| [glossary/glossary_bakuchou.md](glossary/glossary_bakuchou.md) | 爆釣・貧果 | 完了 | 2026-08-24 |
| [glossary/glossary_saogasira.md](glossary/glossary_saogasira.md) | 竿頭 | 完了 | 2026-08-21 |
| [glossary/glossary_zabuton.md](glossary/glossary_zabuton.md) | 座布団 | 完了 | 2026-08-21 |
| [glossary/glossary_soku.md](glossary/glossary_soku.md) | 束(そく)・尾数 | 完了 | 2026-08-21 |
| [glossary/glossary_iregui.md](glossary/glossary_iregui.md) | 入れ食い | 完了 | 2026-08-24 |
| [glossary/glossary_oigui.md](glossary/glossary_oigui.md) | 追い食い | 完了 | 2026-08-24 |
| [glossary/glossary_mojiri.md](glossary/glossary_mojiri.md) | モジリ・ライズ | 完了 | 2026-08-21 |
| [glossary/glossary_ikie.md](glossary/glossary_ikie.md) | 生き餌 | 完了 | 2026-08-21 |
| [glossary/glossary_hadou.md](glossary/glossary_hadou.md) | 波動 | 完了 | 2026-08-21 |
| [glossary/glossary_parasol.md](glossary/glossary_parasol.md) | パラソル | 完了 | 2026-08-21 |
| [glossary/glossary_lifejacket.md](glossary/glossary_lifejacket.md) | ライフジャケット | 完了 | 2026-08-25 |
| [glossary/glossary_shiomihyou.md](glossary/glossary_shiomihyou.md) | 潮見表 | 完了 | 2026-08-21 |
| [glossary/glossary_catchrelease.md](glossary/glossary_catchrelease.md) | キャッチアンドリリース | 完了 | 2026-08-24 |
| [glossary/glossary_worm.md](glossary/glossary_worm.md) | ワーム(ソフトルアー) | 完了 | 2026-08-21 |
| [glossary/glossary_jighead.md](glossary/glossary_jighead.md) | ジグヘッド | 完了 | 2026-08-21 |
| [glossary/glossary_rockfish.md](glossary/glossary_rockfish.md) | ロックフィッシュ | 完了 | 2026-08-21 |
| [glossary/glossary_ukishita.md](glossary/glossary_ukishita.md) | ウキ下 | 完了 | 2026-08-25 |
| [glossary/glossary_kassei.md](glossary/glossary_kassei.md) | 活性(高活性・低活性) | 下書き | 2026-09-14 |
| [glossary/glossary_itofuke.md](glossary/glossary_itofuke.md) | 糸フケ | 下書き | 2026-09-14 |
| [glossary/glossary_sokotori.md](glossary/glossary_sokotori.md) | 底取り | 下書き | 2026-09-14 |
| [glossary/glossary_nezure.md](glossary/glossary_nezure.md) | 根ズレ | 下書き | 2026-09-14 |
| [glossary/glossary_takagire.md](glossary/glossary_takagire.md) | 高切れ | 下書き | 2026-09-14 |
| [glossary/glossary_backlash.md](glossary/glossary_backlash.md) | バックラッシュ | 下書き | 2026-09-14 |
| [glossary/glossary_tegaeshi.md](glossary/glossary_tegaeshi.md) | 手返し | 下書き | 2026-09-14 |
| [glossary/glossary_mukouawase.md](glossary/glossary_mukouawase.md) | 向こうアワセ | 下書き | 2026-09-14 |
| [glossary/glossary_sure.md](glossary/glossary_sure.md) | スレ(スレ掛かり・スレる) | 下書き | 2026-09-14 |
| [glossary/glossary_barbless.md](glossary/glossary_barbless.md) | カエシ・バーブレス | 下書き | 2026-09-14 |
| [glossary/glossary_gandama.md](glossary/glossary_gandama.md) | ガン玉 | 下書き | 2026-09-14 |
| [glossary/glossary_ukidome.md](glossary/glossary_ukidome.md) | ウキ止め | 下書き | 2026-09-14 |
| [glossary/glossary_doutsuki.md](glossary/glossary_doutsuki.md) | 胴突き仕掛け | 下書き | 2026-09-14 |
| [glossary/glossary_denkiuki.md](glossary/glossary_denkiuki.md) | 電気ウキ | 下書き | 2026-09-14 |
| [glossary/glossary_shore.md](glossary/glossary_shore.md) | ショア・オフショア | 下書き | 2026-09-14 |
| [glossary/glossary_shusseuo.md](glossary/glossary_shusseuo.md) | 出世魚 | 下書き | 2026-09-14 |
| [glossary/glossary_ageshio.md](glossary/glossary_ageshio.md) | 上げ潮・下げ潮 | 下書き | 2026-09-14 |
| [glossary/glossary_surf.md](glossary/glossary_surf.md) | サーフ | 下書き | 2026-09-14 |
| [glossary/glossary_gorota.md](glossary/glossary_gorota.md) | ゴロタ(ゴロタ浜・ゴロタ場) | 下書き | 2026-09-14 |
| [glossary/glossary_lunker.md](glossary/glossary_lunker.md) | ランカー | 下書き | 2026-09-14 |

## 16. 運用メモ
- 新規トピック追加時は該当カテゴリの表に行を追加し、ファイル作成後にステータス・更新日を更新する。
- categoryとtechniqueは別物である。categoryはDAIWAの釣種分類に対応する「釣り方の種類」(例: アジング、サビキ釣り)を1種1記事でまとめ、対象魚・タックル傾向・基本手順を扱う。techniqueは複数のcategoryにまたがりうる個別の技術・コツ(例: ワンピッチジャーク、アワセ方)を扱う。旧`technique/`の内容は2026-08-28に`category/`へ移行した。
- テンプレートは[_templates/](_templates/)配下を参照してコピーする。
- locationは遊漁券・禁漁区など法令が絡むため、対象エリア選定を先に確定させてから着手する。
- 「1テーマ = 1ファイルを基本とする」(CLAUDE.md)の例外として、密接に関連する複数語(例: スピニングリール・ベイトリール、ナイロン・フロロ・PEラインなど対比して覚える語群)は1ファイルにまとめてよい。ファイル名・見出しは代表語または「語A・語B」の形式で表し、INDEX.mdのトピック欄にも含まれる語をすべて記載する。
- 下書きの添削には[wiki-proofreadスキル](.claude/skills/wiki-proofread/SKILL.md)(`/wiki-proofread <ファイルパス>`)を使う。日本語校正・事実と推測の区別・出典明記・テンプレート準拠などを一括チェックできる。
- 出典の正確性検証には[wiki-factcheckスキル](.claude/skills/wiki-factcheck/SKILL.md)(`/wiki-factcheck <ファイルパス>`)を使う。記載済みの出典を実際に取得し、本文記述との整合性・一次情報性・リンク切れの有無を確認する。
- glossary記事の関連用語見直しには[wiki-relatedtermsスキル](.claude/skills/wiki-relatedterms/SKILL.md)(`/wiki-relatedterms <ファイルパス>`)を使う。既存記事との相互リンクを補い、記事が存在しない用語はスタブ記事を新規作成する。
- safety記事の執筆・リライトには[wiki-safetywriteスキル](.claude/skills/wiki-safetywrite/SKILL.md)(`/wiki-safetywrite <ファイルパス>`)を使う。報告書的な箇条書き羅列ではなく、読者に教える文章形式で書くsafetyカテゴリ特有のスタイル(詳細は[CLAUDE.md](CLAUDE.md)「safetyカテゴリの執筆スタイル」)を適用する。
- manner記事の執筆・リライトには[wiki-mannerwriteスキル](.claude/skills/wiki-mannerwrite/SKILL.md)(`/wiki-mannerwrite <ファイルパス>`)を使う。safetyカテゴリと同様、読者に教える文章形式で書くmannerカテゴリ特有のスタイル(詳細は[CLAUDE.md](CLAUDE.md)「mannerカテゴリの執筆スタイル」)を適用する。
- 記事への画像の配置には、全カテゴリ共通で[wiki-imageスキル](.claude/skills/wiki-image/SKILL.md)(`/wiki-image <ファイルパス>`)を使う。元画像の変換から、本文への挿入、参照切れの確認までを行う。画像がまだない記事には、どこに何の画像が要るかを提案する。
- TSURI HUB本体への統合方式(`import_wiki`コマンドによるDBへの取り込み・本番運用の考え方)、および画像を扱う際の方針(縮小済みの画像を`images/`に置き、記事と一緒に取り込む設計)は[CLAUDE.md](CLAUDE.md)の「TSURI HUB本体への統合方針」「画像の扱い」を参照。
