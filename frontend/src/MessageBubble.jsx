function MessageBubble({ message, isOwn, showSender, isGrouped }) {
  const time = new Date(message.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div
      className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} ${
        isGrouped ? 'mt-1' : 'mt-3.5 first:mt-0'
      }`}
    >
      {showSender && (
        <span className="text-xs font-medium text-slate-500 mb-1 px-1">
          {message.sender}
        </span>
      )}

      <div
        className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-xs ${
          isOwn
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
        <span
          className={`block text-[10px] mt-1 text-right ${
            isOwn ? 'text-blue-100' : 'text-slate-400'
          }`}
        >
          {time}
        </span>
      </div>
    </div>
  )
}

export default MessageBubble
