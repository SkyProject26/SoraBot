import { Interaction } from 'discord.js';

export default {
  name: 'interactionCreate',
  once: false, // ユーザーがアクションを起こすたびに何度も実行する
  async execute(interaction: Interaction, client: any) {
    
    // =========================================================
    // 1. スラッシュコマンド または 右クリックメニュー(コンテキストメニュー) の処理
    // =========================================================
    if (interaction.isChatInputCommand() || interaction.isContextMenuCommand()) {
      const command = client.commands.get(interaction.commandName);

      if (!command) return;

      try {
        // 各コマンドファイルに書かれている execute() を実行する
        await command.execute(interaction, client);
      } catch (error) {
        console.error(`[❌ Error] Command execution failed:`, error);
        
        // ユーザー向けのエラー返信（すでに返信済みの場合は追記、未返信なら新規送信）
        const errorMessage = { content: 'コマンドの実行中にエラーが発生しました。', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
      return;
    }

    // =========================================================
    // 2. ボタン（認証、ロール、Giveaway、チケット作成など）の処理
    // =========================================================
    if (interaction.isButton()) {
      const customId = interaction.customId;
      console.log(`[Button Pressed] ${interaction.user.tag} clicked: ${customId}`);

      // 【💡ヒント】今後、各機能のボタンの処理をここに追記していきます！
      // 例: if (customId === 'verify_button') { ... }
      
      // まだ中身がない状態でエラーにならないよう、一旦ダミーの応答を返しておきます
      await interaction.reply({ content: `ボタン「${customId}」を検知しました！（実装準備中）`, ephemeral: true });
      return;
    }

    // =========================================================
    // 3. セレクトメニュー（チケットのカテゴリ選択、ロール選択など）の処理
    // =========================================================
    if (interaction.isStringSelectMenu()) {
      const customId = interaction.customId;
      console.log(`[Select Menu] ${interaction.user.tag} selected an option in: ${customId}`);

      // 【💡ヒント】ここにセレクトメニューの処理を追記していきます
      
      await interaction.reply({ content: `メニュー「${customId}」の選択を検知しました！（実装準備中）`, ephemeral: true });
      return;
    }

    // =========================================================
    // 4. モーダル（チケットの質問入力、Ban異議申し立てフォームなど）の処理
    // =========================================================
    if (interaction.isModalSubmit()) {
      const customId = interaction.customId;
      console.log(`[Modal Submitted] ${interaction.user.tag} submitted modal: ${customId}`);

      // 【💡ヒント】ここに文字入力フォーム送信後の処理を追記していきます
      
      await interaction.reply({ content: `入力フォーム「${customId}」の送信を検知しました！（実装準備中）`, ephemeral: true });
      return;
    }
  },
};