# Actions Status Discord (and Slack!)

Post GitHub Actions status to Discord as an beautiful embed.

**Now with Slack support ✨**

| Discord | Slack |
| - | - |
| <img width="335" height="224" alt="image" src="https://github.com/user-attachments/assets/c0aa6da3-093d-4341-9577-47349e6fbc4f" /> | <img width="398" height="225" alt="image" src="https://github.com/user-attachments/assets/8b504995-a2dd-4006-a29c-954061ab09f5" /> |

- 🍣 **_Super Easy!_** Works perfectly out of the box, also super customizable!
- 🍣 **_OS & Arch-agnostic!_** Tested against all GitHub-hosted runners including Ubuntu ARM and macOS Apple Silicon. [Check out test workflow](https://github.com/sarisia/actions-status-discord/actions/workflows/release.yml)
- 🍣 **_Fast!_** JavaScript action! Faster than ones written as Docker container action

## Usage

### Minimum

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always() # make sure failure is reported
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
```

<img width="335" height="224" alt="image" src="https://github.com/user-attachments/assets/c0aa6da3-093d-4341-9577-47349e6fbc4f" />

### Slack

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always() # make sure failure is reported
  id: status # give this step an ID to reference its outputs later
  with:
    ack_no_webhook: true # suppress "no webhook given" warning

- uses: slackapi/slack-github-action@v4
  if: always()
  with:
    webhook: ${{ secrets.SLACK_WEBHOOK_URL }}
    webhook-type: incoming-webhook
    payload: ${{ steps.status.outputs.slack_payload }}
```

<img width="398" height="225" alt="image" src="https://github.com/user-attachments/assets/8b504995-a2dd-4006-a29c-954061ab09f5" />

See [Post to Slack](#post-to-slack) for details.

### Full options

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always() # make sure failure is reported
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
    status: ${{ job.status }}
    content: "Hey <@316911818725392384> <@US1PSMA4D>" # send ping to both Discord and Slack user
    title: "deploy"
    description: "Build and deploy to GitHub Pages"
    image: ${{ secrets.EMBED_IMAGE }}
    color: 0x0000ff
    url: "https://github.com/sarisia/actions-status-discord"
    username: GitHub Actions # won't work for Slack webhook (use Slack bot token)
    avatar_url: ${{ secrets.AVATAR_URL }} # won't work for Slack webhook (use Slack bot token)
```

| Discord | Slack |
| - | - |
| <img width="402" height="606" alt="image" src="https://github.com/user-attachments/assets/fd0b2820-7388-40ef-8bb1-b2334ee99a57" /> | <img width="437" height="742" alt="image" src="https://github.com/user-attachments/assets/72105f19-8f79-446d-8425-4d85958e9e57" /> |

### No detail

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always() # make sure failure is reported
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
    nodetail: true
    title: "New version of `software` is ready!"
    description: |
      Version `${{ github.event.release.tag_name }}`
      Click [here](${{ github.event.release.html_url }}) to download!
    color: 0xff91a4
```

| Discord | Slack |
| - | - |
| <img width="283" height="127" alt="image" src="https://github.com/user-attachments/assets/62978731-5c53-4613-a59f-48392b34fc51" /> | <img width="265" height="116" alt="image" src="https://github.com/user-attachments/assets/7a52345b-67ce-45e3-959b-cf7d64b21a44" /> |

## Configuration

### Environment Variables

| Key | Value | Description |
| - | - | - |
| `DISCORD_WEBHOOK` | Discord webhook endpoind like:<br>`https://discordapp.com/api/webhooks/...` | You can provide webhook via inputs either.<br>**DO NOT APPEND [`/github` SUFFIX](https://discord.com/developers/docs/resources/webhook#execute-githubcompatible-webhook)!**

### Inputs

#### General customizations

| Key | Value | Default | Discord | Slack | Description |
| - | - | - | - | - | - |
| `webhook` | String | `env.DISCORD_WEBHOOK` | ✅ | | Discord webhook endpoind like:<br>`https://discordapp.com/api/webhooks/...`<br>This overrides `env.DISCORD_WEBHOOK`.<br>**DO NOT APPEND [`/github` SUFFIX](https://discord.com/developers/docs/resources/webhook#execute-githubcompatible-webhook)!**<br>ℹ️ Slack: not used, since the Slack action sends the message, not this action. |
| `status` | `Success`, `Failure` or `Cancelled` | `${{ job.status }}` | ✅ | ✅ | See [Document for `job` context](https://help.github.com/en/actions/reference/context-and-expression-syntax-for-github-actions#job-context) |
| `content` | String<br>Markdown | | ✅ | ✅ | Content. Shown as an message outside of the embed. See [Mention to user/role](#mention-to-user/role) |
| `title` | String<br>Markdown | `${{ github.workflow}}` | ✅ | ✅ | String included in embed title. |
| `description` | String<br>Markdown | | ✅ | ✅ | Description included in message |
| `image` | String | | ✅ | ⚠️ | Image attached to the message<br>⚠️ Slack: the whole message is rejected if Slack cannot download the image. |
| `color` | Hex string like: `0xFFFFFF` | | ✅ | ✅ | Overrides Discord embed color |
| `url` | String | | ✅ | ✅ | URL to jump when the title is clicked |
| `username` | String | | ✅ | ⚠️ | Overrides Discord webhook username<br>⚠️ Slack: ignored on incoming webhooks of Slack apps. When sending with the `chat.postMessage` method, your Slack app needs the `chat:write.customize` bot token scope (add it in your app's **OAuth & Permissions** page, then reinstall the app). |
| `avatar_url` | String | | ✅ | ⚠️ | Overrides Discord webhook avatar url<br>⚠️ Slack: ignored on incoming webhooks of Slack apps. When sending with the `chat.postMessage` method, your Slack app needs the `chat:write.customize` bot token scope (add it in your app's **OAuth & Permissions** page, then reinstall the app). |

#### Advanced usages

| Key | Value | Default | Discord | Slack | Description |
| - | - | - | - | - | - |
| `nofail` | `true` or `false` | `true` | ✅ | | This action won't make workflow failed by default. If set to `false`, this action will set status failed when failed to notify.<br>ℹ️ Slack: has no effect on Slack delivery, since the Slack action sends the message, not this action. |
| `nocontext` | `true` or `false` | `false` | ✅ | ✅ | Set `true` to suppress GitHub context fields (`Repository`, `Ref`, etc). |
| `noprefix` | `true` or `false` | `false` | ✅ | ✅ | Set `true` to avoid appending job status (`Success: `, etc.) to title |
| `nodetail` | `true` or `false` | `false` | ✅ | ✅ | Set `true` will set both `nocontext` and `noprefix` to `true` |
| `notimestamp` | `true` or `false` | `false` | ✅ | ✅ | Set `true` to avoid appending timestamp |
| `ack_no_webhook` | `true` or `false` | `false` | ✅ | ⚠️ | Set `true` to suppress error which raised when webhook is not set<br>⚠️ Slack: required when posting to Slack only, since no Discord webhook is set. |


<details>
<summary>Show deprecated</summary>

| Key | Value | Default | Discord | Slack | Description |
| - | - | - | - | - | - |
| `job` | String<br>Markdown | | ✅ | ✅ | **Deprecated. Will be removed in v2**<br>Job name included in message title. Overrides `title` input. |

</details>

<!-- ## Migrate to v2

### input `job` is now `title`

`job` input is deprecated and now removed in v2.

Just change `job` to `title` in your workflow file to make it work. -->


### Outputs

| Key | Description |
| - | - |
| `payload` | Discord webhook payload. See [Full payload control](#full-payload-control) |
| `slack_payload` | Slack message payload equivalent to `payload`.<br>**NOT SENT BY THIS ACTION**, so you need to send it yourself. See [Post to Slack](#post-to-slack) |


## Tips

### Using markdown

Some fields support markdown syntax.

```yaml
- uses: sarisia/actions-status-discord@v1
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
    nodetail: true
    title: "New version of `software` is ready!"
    description: |
      Version `${{ github.event.release.tag_name }}`
      Click [here](${{ github.event.release.html_url }}) to download!
    color: 0xff91a4
```

| Discord | Slack |
| - | - |
| <img width="283" height="127" alt="image" src="https://github.com/user-attachments/assets/62978731-5c53-4613-a59f-48392b34fc51" /> | <img width="265" height="116" alt="image" src="https://github.com/user-attachments/assets/7a52345b-67ce-45e3-959b-cf7d64b21a44" /> |

### Mention to user/role

Since `@mention` inside the embed does not generate ping to users,
you can use `content` input to mention users/roles:

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always()
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK }}
    content: "Hey <@316911818725392384> <@US1PSMA4D>"
```

See the [Discord Developer Docs](https://discord.com/developers/docs/reference#message-formatting) and [Slack Developer Docs](https://docs.slack.dev/messaging/formatting-message-text#mentioning-users) for available formats.

### Trigger multiple webhooks

You can set multiple webhooks separated with EOL (line break, `\n`) to Secrets.

For example, set Secrets to:
```
https://discordapp.com/api/webhooks/...
https://media.guilded.gg/webhooks/...
https://this-is-invalid-webhook-endpoint.invalid/...
```
will trigger these 3 webhooks simultaneously.

If some of these webhooks are failed, other deliveries will **NOT** be cancelled.

If the option `nofail` is set to `false` and any of one fail, the action will set
workflow status to `Failure`.

### Full payload control

You can modify payload before sending to Discord:

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always()
  id: webhook # set id to reference output payload later
  with:
    nofail: false
    ack_no_webhook: true # set this to suppress error which is raised when nofail is disabled and webhook is not set
    # webhook is not set here!
  
- run: npm install axios
- uses: actions/github-script@v7
  env:
    WEBHOOK_PAYLOAD: ${{ steps.webhook.outputs.payload }}
    WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK }}
  with:
    script: |
      const axios = require("axios")

      const { WEBHOOK_PAYLOAD, WEBHOOK_URL } = process.env

      const payload = JSON.parse(WEBHOOK_PAYLOAD)

      // modify payload as you like
      delete payload.embeds[0].color

      // send to Discord
      axios.post(WEBHOOK_URL, payload)
```

[See actions/github-script docs](https://github.com/actions/github-script)

### Post to Slack

This action also builds a Slack message (Block Kit blocks inside a colored attachment, laid out like the Discord embed) and emits it to `outputs.slack_payload`.

**IT IS NOT SENT BY THIS ACTION**, so you need to send it yourself.
Use the [official Slack action](https://github.com/slackapi/slack-github-action) to send it:

```yaml
- uses: sarisia/actions-status-discord@v1
  if: always() # make sure failure is reported
  id: status # give this step an ID to reference its outputs later
  with:
    ack_no_webhook: true # suppress "no webhook given" warning

- uses: slackapi/slack-github-action@v4
  if: always()
  with:
    webhook: ${{ secrets.SLACK_WEBHOOK_URL }}
    webhook-type: incoming-webhook
    payload: ${{ steps.status.outputs.slack_payload }}
```

### GHES, Gitea and Forgejo

This actions may work with [GHES](https://docs.github.com/en/enterprise-server@3.8/admin/github-actions/managing-access-to-actions-from-githubcom/about-using-actions-in-your-enterprise), [Gitea](https://blog.gitea.io/2022/12/feature-preview-gitea-actions/) and [Forgejo](https://forgejo.org/2023-02-27-forgejo-actions/), but not tested against yet.

If you have any issues, please let us know in Discussions or Issues.

### Guilded webhook support

As [Guilded](https://guilded.gg) supports [Discord Webhooks API](https://discord.com/developers/docs/resources/webhook#execute-webhook),
you can use Guilded webhook endpoint in the same way as Discord webhook.

### Verifying Artifact Attestations

This action is shipped with [Artifact attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds#about-verifying-artifact-attestations)
for `action.yml` and `lib/index.js`.

You can verify these files with [GitHub CLI](https://cli.github.com/):

```
$ gh attestation verify --repo sarisia/actions-status-discord lib/index.js
Loaded digest sha256:4cc20dac6053670b29ff3ae8b9ddeafeed73fe79e5ab31fd8e34b6acd44d30c3 for file://lib/index.js
Loaded 1 attestation from GitHub API
✓ Verification succeeded!

sha256:4cc20dac6053670b29ff3ae8b9ddeafeed73fe79e5ab31fd8e34b6acd44d30c3 was attested by:
REPO                            PREDICATE_TYPE                  WORKFLOW                                              
sarisia/actions-status-discord  https://slsa.dev/provenance/v1  .github/workflows/release.yml@refs/tags/v.1.14.3-pre.0
```

## FAQ

### `Error: Webhook response: 400: {"sender":["This field is required"]}`

Do not append `/github` suffix to your webhook URL. See [Inputs](#inputs) section.

## Questions? Bugs?

Feel free to ask in [Discussions](https://github.com/sarisia/actions-status-discord/discussions),
or report bugs in [Issues](https://github.com/sarisia/actions-status-discord/issues)!
