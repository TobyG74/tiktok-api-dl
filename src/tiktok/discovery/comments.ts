import { fetch } from "undici"
import { WEB_ENDPOINTS } from "../shared/endpoints"
import { _getCommentsParams } from "./params"
import { parseTikTokApiResponse } from "../session/api"
import type { Comments, TiktokVideoCommentsResponse } from "./commentTypes"
import { isTikTokMediaUrl } from "../shared/urls"
import { createDispatcher } from "../shared/proxy"

type ApiComment = {
  cid: string
  text: string
  comment_language?: string
  create_time?: number
  digg_count?: number
  is_author_digged?: boolean
  is_comment_translatable?: boolean
  reply_comment_total?: number
  reply_comment?: ApiComment[] | null
  share_info?: { url?: string }
  user: {
    uid: string
    nickname: string
    unique_id: string
    custom_verify?: string
    avatar_thumb?: { url_list?: string[] }
  }
}

type CommentPage = {
  comments?: ApiComment[] | null
  has_more?: number | boolean
  cursor?: number | string
}

export const getComments = async (
  url: string,
  proxy?: string,
  commentLimit?: number
): Promise<TiktokVideoCommentsResponse> => {
  try {
    if (!isTikTokMediaUrl(url)) {
      return { status: "error", message: "Invalid TikTok URL" }
    }

    url = url.replace("https://vm", "https://vt")

    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      ...createDispatcher(proxy)
    })

    const responseUrl: string = response.url
    const idMatch = responseUrl.match(/\d{17,21}/g)
    if (!idMatch) {
      return {
        status: "error",
        message: "Failed to extract video ID from URL"
      }
    }

    const comments = await parseComments(idMatch[0], commentLimit, proxy)
    if (!comments.length) {
      return { status: "error", message: "No comments found!" }
    }

    return {
      status: "success",
      result: comments,
      totalComments: comments.length
    }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to fetch comments"
    }
  }
}

const requestComments = async (id: string, cursor: string, proxy?: string): Promise<CommentPage> => {
  const res = await fetch(
    `${WEB_ENDPOINTS.comments}?${_getCommentsParams(id, cursor)}`,
    {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.114 Safari/537.36"
      },
      ...createDispatcher(proxy)
    }
  )
  return parseTikTokApiResponse<CommentPage>(res.status, await res.text())
}

const mapComment = (item: ApiComment, replyComment: Comments[] = []): Comments => ({
  cid: item.cid,
  text: item.text,
  commentLanguage: item.comment_language ?? "",
  createTime: item.create_time ?? 0,
  likeCount: item.digg_count ?? 0,
  isAuthorLiked: item.is_author_digged ?? false,
  isCommentTranslatable: item.is_comment_translatable ?? false,
  replyCommentTotal: item.reply_comment_total ?? replyComment.length,
  user: {
    uid: item.user.uid,
    avatarThumb: item.user.avatar_thumb?.url_list ?? [],
    nickname: item.user.nickname,
    username: item.user.unique_id,
    isVerified: Boolean(item.user.custom_verify)
  },
  url: item.share_info?.url ?? "",
  replyComment
})

const parseComments = async (id: string, commentLimit?: number, proxy?: string): Promise<Comments[]> => {
  const comments: Comments[] = []
  const limit = commentLimit && commentLimit > 0 ? Math.floor(commentLimit) : Infinity
  const seenCursors = new Set<string>()
  let cursor = "0"
  while (comments.length < limit && !seenCursors.has(cursor)) {
    seenCursors.add(cursor)
    const result = await requestComments(id, cursor, proxy)
    if (!result.comments?.length) break

    for (const item of result.comments.slice(0, limit - comments.length)) {
      comments.push(mapComment(item, item.reply_comment?.map((reply) => mapComment(reply))))
    }

    if ((result.has_more !== 1 && result.has_more !== true) || result.cursor == null) break
    cursor = String(result.cursor)
  }

  return comments
}
