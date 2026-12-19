# 本番WIKIへの反映手順

本リポジトリの`main`ブランチのMarkdownを、TSURI HUB本体(`100_WebApp/turi`)の`import_wiki`コマンドで本番DBへ取り込む手順。
取り込みの方針は[CLAUDE.md](CLAUDE.md)の「TSURI HUB本体への統合方針」を参照。

<!-- TOC tocDepth:2..3 chapterDepth:2..6 -->

- [本番WIKIへの反映手順](#本番wikiへの反映手順)
  - [1. 取り込みの仕組み](#1-取り込みの仕組み)
  - [2. 手順](#2-手順)
    - [2.0 (画像を使う場合)画像を変換する](#20-画像を使う場合画像を変換する)
    - [2.1 wikiリポジトリ: mainへpushする](#21-wikiリポジトリ-mainへpushする)
    - [2.2 (任意)開発環境で予行する](#22-任意開発環境で予行する)
    - [2.3 本番サーバーで取り込む](#23-本番サーバーで取り込む)
    - [2.4 反映を確認する](#24-反映を確認する)
  - [3. 注意点](#3-注意点)
  - [4. 戻し方](#4-戻し方)

<!-- /TOC -->

## 1. 取り込みの仕組み

本番サーバーにはこのリポジトリを置かない。
`import_wiki --github-repo`がGitHubからtarballを一時取得し、取り込み後に破棄する。

- **取り込み元**: GitHubの`main`ブランチ(`--ref`で変更可)。未pushのコミットや未追跡のファイルは取り込まれない。
- **取り込み対象**: カテゴリのフォルダ(`species/`、`glossary/`など)直下の`*.md`のみ。`CLAUDE.md`、`INDEX.md`、`_templates/`、本ファイルは対象外。
- **画像**: 記事が参照する`images/`配下のWebPを、本体のメディア(`/media/wiki/`)へ保存する。保存名に中身のハッシュが入るため、同じ名前で差し替えてもキャッシュに残らず新しい画像が表示される。
- **カテゴリの判定**: frontmatterの`category`で判定する。本体側の定義(`WikiFormConst.CATEGORY`)にない値のファイルはスキップされる。
- **記事の特定**: `source_path`(例: `species/species_aji.md`)をキーに新規作成または更新する。
- **公開制御**: `status: 完了`の記事は、取り込みのたびに`is_published=True`になる。それ以外のステータスでは`is_published`を変更しない。

## 2. 手順

### 2.0 (画像を使う場合)画像を変換する

配置・記法のルールは[CLAUDE.md](CLAUDE.md)の「画像の扱い」を参照。

1. 元画像(jpg・png・webp)を`image_inbox/<カテゴリ>/<記事のファイル名>/`に置く(例: `image_inbox/knot/knot_chichiwa/01.jpg`)。
2. Docker Desktopを起動し、本リポジトリのルートで変換する。本体の開発イメージ(`turi-web`)を使う。

   ```powershell
   .\tools\convert_images.cmd
   ```

3. 出力された`![画像の説明](../images/…)`を記事に貼り、説明を書き換える。VSCodeのプレビューで表示を確認できる。
4. `images/`に作られたファイルを、記事と一緒にコミットする。

### 2.1 wikiリポジトリ: mainへpushする

作業ブランチ → `develop` → `main`の順にマージし、`main`をpushする。

```bash
git switch develop && git merge <作業ブランチ>
git switch main && git merge develop
git push origin develop main
```

push漏れがないことを確認する。
どちらのコマンドも何も出力されなければよい。

```bash
git fetch origin
git status --short                     # 未コミット・未追跡のファイルがないこと
git log --oneline origin/main..main    # 未pushのコミットがないこと
```

`status: 完了`の記事は取り込んだ時点で公開される。
pushする前に、公開してよい記事だけが`完了`になっているかを確認する。

### 2.2 (任意)開発環境で予行する

`--ref`でブランチを指定できるため、`main`へマージする前に`develop`の内容で試せる。
本体リポジトリのルートで実行する。

```bash
docker compose -f compose.yaml exec web python manage.py import_wiki --github-repo https://github.com/nakata-shoma/tsuri-hub-wiki.git --ref develop
```

開発環境の作業フォルダは`/app/src`のため、`manage.py`と書く(本番とは異なる)。

### 2.3 本番サーバーで取り込む

本番サーバーにssh接続し、本体リポジトリのルートで実行する。

```bash
export DC="docker compose -f compose.prod.yaml"

# 取り込み前にDBをバックアップする(保存先: ./backups/manual/)
$DC exec -T backup sh /scripts/db_backup.sh manual

# 取り込む(--refを省略するとmain)
$DC exec -T web python src/manage.py import_wiki --github-repo https://github.com/nakata-shoma/tsuri-hub-wiki.git
```

本番の`web`コンテナの作業フォルダは`/app`のため、`src/manage.py`と書く。

成功すると、次のように出力される。

```
GitHubから取得中: nakata-shoma/tsuri-hub-wiki@main
インポート完了: 新規N件 / 更新M件 / 変更なしL件 / スキップ0件 / 自動公開K件 / 画像除外0件
```

`skip (未知のcategory: …)`が出た場合は、そのファイルのfrontmatterの`category`を見直す。
`画像を除外 (…)`が出た場合は、その画像だけが本文から取り除かれている。表示された理由に従って直し、pushし直して取り込む。

### 2.4 反映を確認する

手元のPC(Git Bash)で実行してよい。
本番のドメインは`tsuri-one.com`である(`tsuri-hub.com`は301で転送されるため、確認には使わない)。

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://tsuri-one.com/wiki/    # 200なら正常
```

- 本体の管理画面のWiki記事一覧で、件数と公開状態を確認する。
- 新しく取り込んだ記事をいくつか開き、本文の内部リンクを確認する。リンク先が未公開の場合、リンクは外れて「(記事準備中)」と表示される。

画像入りの記事を反映した場合は、その記事のURLで画像も確認する。

```bash
p=https://tsuri-one.com/wiki/knot/chichiwa/    # 確認する記事のURL
curl -s "$p" | grep -oE '/media/wiki/[^"]+\.webp' | sort -u | while read -r u; do curl -s -o /dev/null -w "%{http_code} %{content_type} $u\n" "https://tsuri-one.com$u"; done
curl -s "$p" | grep -c '&lt;img'
```

- 1つ目は、記事の画像の枚数だけ`200 image/webp`の行が出ればよい。
  - 1行も出ない場合は、画像が本文に入っていない。取り込みの出力の`画像を除外 (…)`を確認する。
  - `404`の場合は、画像は保存されたが配信されていない。本体のメディア(`/media/`)の配信設定を確かめる。
- 2つ目は`0`ならよい。1以上なら、画像の代わりにタグの文字列が表示されている(番号付きの手順の中で4つ以上字下げした場合など)。
- ブラウザでも開き、手順の番号が途中で1に戻っていないこと、スマートフォンの幅で図がはみ出さないことを確かめる。

## 3. 注意点

- **差し替え・削除した画像の旧ファイルは、本番のメディアに残る。** 記事からは参照されないが、URLを知っていれば開ける。
- **取り込みは追加と更新しか行わない。** リポジトリから削除・リネームしたファイルの記事はDBに残り、公開中ならそのまま公開され続ける。リネームすると新しいslugで別の記事が作られるため、古い記事は管理画面で非公開にする。
- **`完了`の記事は、管理画面で非公開にしても次回の取り込みで公開に戻る。** 非公開のままにしたい記事は、本リポジトリ側の`status`も`完了`から外す。
- **内部リンクは取り込み時に解決される。** 管理画面で記事を手動公開しても、その記事へのリンクは次回の取り込みまで「(記事準備中)」のまま残る。手動公開した後は、もう一度取り込む。
- **結果を事前に確かめるオプション(`--dry-run`など)はない。** 事前確認には2.2の予行を使う。
- 本番の`web`コンテナから`codeload.github.com`へ接続できる必要がある(タイムアウトは30秒)。

## 4. 戻し方

- **特定の記事をすぐに非公開にする**: 管理画面で`is_published`を外す。続けて本リポジトリ側の`status`を`完了`以外に変えてpushする(変えないと次回の取り込みで公開に戻る)。
- **本文の変更を戻す**: 本リポジトリで該当コミットを`git revert`し、2.1〜2.3を行う。取り込みは本文を上書きするため、戻した内容が反映される。ただし、戻したコミットで追加された記事はDBに残るため、管理画面で非公開にする。
- **DB全体を戻す**: 2.3で取ったバックアップ(`./backups/manual/`)がある。DB全体の復元はWiki以外のデータも巻き戻すため、本体リポジトリの手順に従って慎重に判断する。
