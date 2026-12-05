from pydantic import BaseModel, Field


class NetworkObservation(BaseModel):
    duration_seconds: float = Field(ge=0, le=86400)
    packets: int = Field(ge=0, le=10000000)
    bytes_transferred: int = Field(ge=0, le=100000000000)
    source_bytes: int = Field(ge=0, le=100000000000)
    destination_bytes: int = Field(ge=0, le=100000000000)
    destination_port: int = Field(ge=0, le=65535)
    protocol: int = Field(ge=0, le=255)
    unique_destination_ports: int = Field(ge=0, le=65535)
    failed_connections: int = Field(ge=0, le=1000000)