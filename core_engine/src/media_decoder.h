#pragma once

#include <string>
#include <memory>

extern "C" {
#include <libavcodec/avcodec.h>
#include <libavformat/avformat.h>
#include <libswscale/swscale.h>
#include <libavutil/imgutils.h>
}

class MediaDecoder {
public:
    MediaDecoder();
    ~MediaDecoder();
    
    bool LoadMedia(const std::string& file_path);
    bool GetFrame(double timestamp, uint8_t** frame_data, int* width, int* height);
    void Close();
    
    double GetDuration() const;
    int GetWidth() const;
    int GetHeight() const;

private:
    AVFormatContext* format_context_;
    AVCodecContext* codec_context_;
    AVFrame* frame_;
    AVFrame* frame_rgb_;
    SwsContext* sws_context_;
    
    int video_stream_index_;
    uint8_t* buffer_;
    
    bool is_loaded_;
};