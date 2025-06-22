#include "media_decoder.h"
#include <iostream>

MediaDecoder::MediaDecoder()
    : format_context_(nullptr)
    , codec_context_(nullptr)
    , frame_(nullptr)
    , frame_rgb_(nullptr)
    , sws_context_(nullptr)
    , video_stream_index_(-1)
    , buffer_(nullptr)
    , is_loaded_(false) {
}

MediaDecoder::~MediaDecoder() {
    Close();
}

bool MediaDecoder::LoadMedia(const std::string& file_path) {
    // Initialize FFmpeg
    av_register_all();
    
    // Open input file
    if (avformat_open_input(&format_context_, file_path.c_str(), nullptr, nullptr) < 0) {
        std::cerr << "Could not open file: " << file_path << std::endl;
        return false;
    }
    
    // Retrieve stream information
    if (avformat_find_stream_info(format_context_, nullptr) < 0) {
        std::cerr << "Could not find stream information" << std::endl;
        return false;
    }
    
    // Find video stream
    video_stream_index_ = av_find_best_stream(format_context_, AVMEDIA_TYPE_VIDEO, -1, -1, nullptr, 0);
    if (video_stream_index_ < 0) {
        std::cerr << "Could not find video stream" << std::endl;
        return false;
    }
    
    // Get codec parameters
    AVCodecParameters* codec_params = format_context_->streams[video_stream_index_]->codecpar;
    
    // Find decoder
    AVCodec* codec = avcodec_find_decoder(codec_params->codec_id);
    if (!codec) {
        std::cerr << "Codec not found" << std::endl;
        return false;
    }
    
    // Allocate codec context
    codec_context_ = avcodec_alloc_context3(codec);
    if (!codec_context_) {
        std::cerr << "Could not allocate codec context" << std::endl;
        return false;
    }
    
    // Copy codec parameters to context
    if (avcodec_parameters_to_context(codec_context_, codec_params) < 0) {
        std::cerr << "Could not copy codec parameters to context" << std::endl;
        return false;
    }
    
    // Open codec
    if (avcodec_open2(codec_context_, codec, nullptr) < 0) {
        std::cerr << "Could not open codec" << std::endl;
        return false;
    }
    
    // Allocate frames
    frame_ = av_frame_alloc();
    frame_rgb_ = av_frame_alloc();
    
    if (!frame_ || !frame_rgb_) {
        std::cerr << "Could not allocate frames" << std::endl;
        return false;
    }
    
    // Allocate buffer for RGB frame
    int num_bytes = av_image_get_buffer_size(AV_PIX_FMT_RGB24, codec_context_->width, codec_context_->height, 1);
    buffer_ = (uint8_t*)av_malloc(num_bytes * sizeof(uint8_t));
    
    av_image_fill_arrays(frame_rgb_->data, frame_rgb_->linesize, buffer_, AV_PIX_FMT_RGB24, 
                        codec_context_->width, codec_context_->height, 1);
    
    // Initialize software scaler
    sws_context_ = sws_getContext(
        codec_context_->width, codec_context_->height, codec_context_->pix_fmt,
        codec_context_->width, codec_context_->height, AV_PIX_FMT_RGB24,
        SWS_BILINEAR, nullptr, nullptr, nullptr
    );
    
    is_loaded_ = true;
    return true;
}

bool MediaDecoder::GetFrame(double timestamp, uint8_t** frame_data, int* width, int* height) {
    if (!is_loaded_) return false;
    
    // For now, return a simple placeholder
    *frame_data = buffer_;
    *width = codec_context_->width;
    *height = codec_context_->height;
    
    return true;
}

void MediaDecoder::Close() {
    if (sws_context_) {
        sws_freeContext(sws_context_);
        sws_context_ = nullptr;
    }
    
    if (buffer_) {
        av_free(buffer_);
        buffer_ = nullptr;
    }
    
    if (frame_rgb_) {
        av_frame_free(&frame_rgb_);
    }
    
    if (frame_) {
        av_frame_free(&frame_);
    }
    
    if (codec_context_) {
        avcodec_free_context(&codec_context_);
    }
    
    if (format_context_) {
        avformat_close_input(&format_context_);
    }
    
    is_loaded_ = false;
}

double MediaDecoder::GetDuration() const {
    if (!is_loaded_ || !format_context_) return 0.0;
    return format_context_->duration / (double)AV_TIME_BASE;
}

int MediaDecoder::GetWidth() const {
    if (!is_loaded_ || !codec_context_) return 0;
    return codec_context_->width;
}

int MediaDecoder::GetHeight() const {
    if (!is_loaded_ || !codec_context_) return 0;
    return codec_context_->height;
}