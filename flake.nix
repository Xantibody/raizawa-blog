{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    systems.url = "github:nix-systems/default";
    treefmt-nix.url = "github:numtide/treefmt-nix";
  };

  outputs =
    {
      nixpkgs,
      systems,
      treefmt-nix,
      ...
    }:
    let
      # 各出力をシステムごとに展開する。pkgsの構築はここ1か所だけ。
      # 出力ごとにimportし直すと、overlayの付け忘れが1つずつ生まれる
      eachSystem =
        f:
        nixpkgs.lib.genAttrs (import systems) (
          system:
          f (
            import nixpkgs {
              inherit system;
              overlays = [
                (import ./nix/textlint-jtf-style.nix)
              ];
            }
          )
        );

      # 検査に使う道具立て。devShellとCIの両方がこれ一つを読む。
      # 一覧をワークフロー側にも書くと、片方だけ足して片方で落ちる
      toolchain =
        pkgs:
        pkgs.buildEnv {
          name = "raizawa-blog-toolchain";
          paths = with pkgs; [
            bun
            cf
            nodejs-slim_24
            mdsf
            rustfmt
            shfmt
          ];
        };

      # 手元でだけ使う道具。記事を書くtextlint/typosはエディタ(nvimのLSP、
      # textlintのMCPサーバ)から、agent-browserはエージェントから呼ぶ。
      # CIは`.#toolchain`しか入れないので、ここへ分けた分は閉包から落ちる
      devTools =
        pkgs: with pkgs; [
          agent-browser
          typos
          (textlint.withPackages [
            textlint-rule-preset-ja-technical-writing
            textlint-rule-prh
            textlint-rule-write-good
            textlint-rule-preset-jtf-style
            "@textlint/markdown"
          ])
        ];

      # 記事のtextlint設定。devShellが.textlintrcへ貼る。
      # 文章の言い回しは書くときの目安で、CIの検査には入れていない
      textlintrc =
        pkgs:
        (pkgs.formats.json { }).generate "textlintrc" {
          plugins = {
            "@textlint/markdown" = true;
          };
          rules = {
            preset-jtf-style = true;
            preset-ja-technical-writing = {
              ja-no-mixed-period = false;
              no-exclamation-question-mark = false;
            };
            write-good = true;
            prh.rulePaths = [
              "${pkgs.textlint-rule-prh}/lib/node_modules/textlint-rule-prh/node_modules/prh/prh-rules/media/techbooster.yml"
              "${pkgs.textlint-rule-prh}/lib/node_modules/textlint-rule-prh/node_modules/prh/prh-rules/media/WEB+DB_PRESS.yml"
            ];
          };
        };

      # AIDEV-NOTE: mdsfはrustfmtに`--edition 2024`を渡し、style edition 2024は短いif/elseを
      # 1行に畳む。記事のコードは書いた形のまま残したいので2021に固定する。
      # 記事の外に置いたrustfmt.tomlは、mdsfが一時ファイルで整形するため読まれない
      postRustfmt =
        pkgs:
        pkgs.writeShellScriptBin "rustfmt" ''
          exec ${pkgs.rustfmt}/bin/rustfmt --style-edition 2021 "$@"
        '';

      # mdsfはコードブロックを各言語のフォーマッタへ渡すので、
      # rustfmtとshfmtがPATHに居ないと黙って素通りする
      treefmt =
        pkgs:
        treefmt-nix.lib.evalModule pkgs (
          { lib, ... }:
          {
            projectRootFile = "flake.nix";
            settings.global.excludes = [
              "node_modules/**"
              "dist/**"
              ".void/**"
              # デザインの受け渡し資料。中身は x-dc の独自要素で標準HTMLとして閉じておらず、
              # 整形器にかけると構文エラーで落ちる。製品コードではないので触らせない
              "design_handoff_paper_blog/**"
            ];
            programs.nixfmt.enable = true;
            # JS/TS/CSS/JSON/YAML/Markdownはプロジェクトのvite-plusが持つoxfmtに任せる。
            # nixpkgsのoxfmtはvite.config.tsのfmtブロック(記事の除外など)を読まないので、
            # ここで別の版を呼ぶと`vp check`と結果が食い違う。bun installの後でしか動かない
            settings.formatter.vp-fmt = {
              command = "${pkgs.bash}/bin/bash";
              options = [
                "-euc"
                ''
                  exec ./node_modules/.bin/vp fmt --no-error-on-unmatched-pattern "$@"
                ''
                "--"
              ];
              includes = [
                "*.css"
                "*.html"
                "*.js"
                "*.json"
                "*.jsonc"
                "*.jsx"
                "*.md"
                "*.mjs"
                "*.ts"
                "*.tsx"
                "*.yaml"
                "*.yml"
              ];
            };
            settings.formatter.mdsf = {
              command = "${pkgs.bash}/bin/bash";
              options = [
                "-euc"
                ''
                  export PATH=${postRustfmt pkgs}/bin:${pkgs.shfmt}/bin:$PATH
                  ${lib.getExe pkgs.mdsf} format "$@"
                ''
                "--"
              ];
              includes = [ "*.md" ];
            };
          }
        );
    in
    {
      formatter = eachSystem (pkgs: (treefmt pkgs).config.build.wrapper);

      packages = eachSystem (pkgs: {
        toolchain = toolchain pkgs;
      });

      devShells = eachSystem (pkgs: {
        default = pkgs.mkShell {
          packages = [ (toolchain pkgs) ] ++ devTools pkgs;

          # 珈琲の記録をビルド時に読む先。CIでは.github/actions/setupが渡す。
          # 手元で動かした記録のサイトを読むときは、コマンドの前で上書きする
          VITE_COFFEE_LOG_URL = "https://coffee.r-aizawa.com";

          shellHook = ''
            [ -f .textlintrc ] && unlink .textlintrc
            ln -s ${textlintrc pkgs} .textlintrc
          '';
        };
      });
    };
}
