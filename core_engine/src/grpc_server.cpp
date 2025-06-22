#include "grpc_server.h"
#include "engine.h"
#include "layer_manager.h"
#include <iostream>

GrpcServer::GrpcServer(Engine* engine, LayerManager* layer_manager)
    : engine_(engine)
    , layer_manager_(layer_manager)
    , running_(false) {
}

GrpcServer::~GrpcServer() {
    Shutdown();
}

void GrpcServer::Run() {
    running_ = true;
    
    std::string server_address("0.0.0.0:50051");
    
    grpc::ServerBuilder builder;
    builder.AddListeningPort(server_address, grpc::InsecureServerCredentials());
    
    // Note: Service implementation would be added here
    // builder.RegisterService(&service_impl_);
    
    server_ = builder.BuildAndStart();
    
    if (server_) {
        std::cout << "gRPC Server listening on " << server_address << std::endl;
        server_->Wait();
    }
}

void GrpcServer::Shutdown() {
    if (server_ && running_) {
        server_->Shutdown();
        running_ = false;
    }
}