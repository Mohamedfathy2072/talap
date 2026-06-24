/**
 * Lightweight modal wrapper around a <video> element. Closes on backdrop
 * click or the × button. Autoplay is enabled (muted) so the admin can
 * preview-scrub quickly during moderation review.
 */
const ProductVideoPlayerModal = ({ video, onClose }) => {
    if (!video) return null;
    return (
        <div className="product-video-player-modal" onClick={onClose}>
            <button type="button" className="close" onClick={onClose}>
                ×
            </button>
            <video
                src={video.videoUrl}
                poster={video.thumbnailUrl || undefined}
                controls
                autoPlay
                muted
                onClick={(e) => e.stopPropagation()}
            />
        </div>
    );
};

export default ProductVideoPlayerModal;
