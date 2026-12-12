import * as constants from './constants'
import { logWarning } from './utils'

export function truncStr(msg: string, length: number) {
    return msg.slice(0, length - 3) + '...'
}

export function fitEmbed(embed: any): any {
    if (embed.title) {
        const titleLen = embed.title.length
        if (titleLen > constants.MAX_EMBED_TITLE_LENGTH) {
            logWarning(`embed title must be shorter than ${constants.MAX_EMBED_TITLE_LENGTH}, got ${titleLen}\n    ${embed.title}`)
            embed.title = truncStr(embed.title, constants.MAX_EMBED_TITLE_LENGTH)
        }
    }
    if (embed.description) {
        const descLen = embed.description.length
        if (descLen > constants.MAX_EMBED_DESCRIPTION_LENGTH) {
            logWarning(`embed description must be shorter than ${constants.MAX_EMBED_DESCRIPTION_LENGTH}, got ${descLen}\n    ${embed.description}`)
            embed.description = truncStr(embed.description, constants.MAX_EMBED_DESCRIPTION_LENGTH)
        }
    }
    if (embed.fields) {
        for (const field of embed.fields) {
            const nameLen = field.name.length
            const valueLen = field.value.length
            if (nameLen > constants.MAX_EMBED_FIELD_NAME_LENGTH) {
                logWarning(`embed field name must be shorter than ${constants.MAX_EMBED_FIELD_NAME_LENGTH}, got ${nameLen}\n    ${field.name}`)
                field.name = truncStr(field.name, constants.MAX_EMBED_FIELD_NAME_LENGTH)
            }
            if (valueLen > constants.MAX_EMBED_FIELD_VALUE_LENGTH) {
                logWarning(`embed field value must be shorter than ${constants.MAX_EMBED_FIELD_VALUE_LENGTH}, got ${valueLen}\n    ${field.value}`)
                field.value = truncStr(field.value, constants.MAX_EMBED_FIELD_VALUE_LENGTH)
            }
        }
    }

    return embed
}

export function fitContent(content: string): string {
    const contentLen = content.length
    if (contentLen > constants.MAX_WEBHOOK_CONTENT_LENGTH) {
        logWarning(`content field must be shorter than ${constants.MAX_WEBHOOK_CONTENT_LENGTH}, got ${contentLen}\n    ${content}`)
        content = truncStr(content, constants.MAX_WEBHOOK_CONTENT_LENGTH)
    }

    return content
}

export function fitSlackBlocks(blocks: any[]): any[] {
    for (const block of blocks) {
        if (block.type !== 'section') {
            continue
        }
        if (block.text) {
            const textLen = block.text.text.length
            if (textLen > constants.MAX_SLACK_SECTION_TEXT_LENGTH) {
                logWarning(`slack section text must be shorter than ${constants.MAX_SLACK_SECTION_TEXT_LENGTH}, got ${textLen}\n    ${block.text.text}`)
                block.text.text = truncStr(block.text.text, constants.MAX_SLACK_SECTION_TEXT_LENGTH)
            }
        }
        if (block.fields) {
            for (const field of block.fields) {
                const fieldLen = field.text.length
                if (fieldLen > constants.MAX_SLACK_SECTION_FIELD_LENGTH) {
                    logWarning(`slack section field must be shorter than ${constants.MAX_SLACK_SECTION_FIELD_LENGTH}, got ${fieldLen}\n    ${field.text}`)
                    field.text = truncStr(field.text, constants.MAX_SLACK_SECTION_FIELD_LENGTH)
                }
            }
        }
    }

    return blocks
}

export function fitSlackText(text: string, length: number, name: string): string {
    if (text.length > length) {
        logWarning(`slack ${name} must be shorter than ${length}, got ${text.length}\n    ${text}`)
        return truncStr(text, length)
    }

    return text
}
