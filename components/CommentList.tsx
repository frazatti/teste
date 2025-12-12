import React from 'react';
import { AnalyzedComment, Sentiment } from '../types';
import { ThumbsUp, ThumbsDown, Minus } from 'lucide-react';

interface CommentListProps {
  comments: AnalyzedComment[];
}

const SentimentIcon = ({ sentiment }: { sentiment: Sentiment }) => {
  switch (sentiment) {
    case Sentiment.POSITIVE:
      return <ThumbsUp className="w-4 h-4 text-green-600" />;
    case Sentiment.NEGATIVE:
      return <ThumbsDown className="w-4 h-4 text-red-600" />;
    default:
      return <Minus className="w-4 h-4 text-gray-500" />;
  }
};

const getBorderColor = (sentiment: Sentiment) => {
    switch (sentiment) {
        case Sentiment.POSITIVE: return 'border-l-green-500';
        case Sentiment.NEGATIVE: return 'border-l-red-500';
        default: return 'border-l-gray-300';
    }
}

const CommentList: React.FC<CommentListProps> = ({ comments }) => {
  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
      {comments.map((comment, idx) => (
        <div 
            key={idx} 
            className={`bg-white p-4 rounded-lg border border-gray-100 shadow-sm border-l-4 ${getBorderColor(comment.sentiment)} transition-all hover:shadow-md`}
        >
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center space-x-2">
              <span className={`p-1 rounded-full ${
                  comment.sentiment === Sentiment.POSITIVE ? 'bg-green-100' : 
                  comment.sentiment === Sentiment.NEGATIVE ? 'bg-red-100' : 'bg-gray-100'
              }`}>
                <SentimentIcon sentiment={comment.sentiment} />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                {comment.sentiment === Sentiment.POSITIVE ? 'Positivo' : 
                 comment.sentiment === Sentiment.NEGATIVE ? 'Negativo' : 'Neutro'}
              </span>
            </div>
          </div>
          <p className="text-gray-800 text-sm mb-2 leading-relaxed">"{comment.originalText}"</p>
          <p className="text-xs text-gray-500 italic border-t border-gray-50 pt-2">
            <span className="font-medium text-gray-600">Destaque:</span> {comment.highlight}
          </p>
        </div>
      ))}
    </div>
  );
};

export default CommentList;