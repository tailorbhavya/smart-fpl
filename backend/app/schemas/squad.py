from pydantic import BaseModel, Field, model_validator

class SquadRequest(BaseModel):

    startingXI: list[str] = Field(
        min_length=11,
        max_length=11
    )

    bench: list[str] = Field(
        min_length=4,
        max_length=4
    )

    @model_validator(mode="after")
    def validate_unique_players(self):

        all_players = self.startingXI + self.bench

        if len(all_players) != len(set(all_players)):
            raise ValueError(
                "Duplicate players are not allowed"
            )

        return self