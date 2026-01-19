import { motion } from 'framer-motion';

export const LoadingSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Cover Letter Skeleton */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-muted animate-pulse" />
          <div className="space-y-2">
            <div className="w-32 h-4 bg-muted animate-pulse rounded" />
            <div className="w-24 h-3 bg-muted animate-pulse rounded" />
          </div>
        </div>
        
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-4 bg-muted animate-pulse rounded"
              style={{ width: `${Math.random() * 40 + 60}%` }}
            />
          ))}
        </div>
      </motion.div>
      
      {/* HR Contacts Skeleton */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-muted animate-pulse" />
          <div className="space-y-2">
            <div className="w-28 h-4 bg-muted animate-pulse rounded" />
            <div className="w-36 h-3 bg-muted animate-pulse rounded" />
          </div>
        </div>
        
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="p-4 rounded-xl border border-border bg-card/50"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="w-32 h-4 bg-muted animate-pulse rounded" />
                  <div className="w-24 h-3 bg-muted animate-pulse rounded" />
                </div>
                <div className="flex gap-2">
                  <div className="w-16 h-8 bg-muted animate-pulse rounded" />
                  <div className="w-20 h-8 bg-muted animate-pulse rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingSkeleton;
