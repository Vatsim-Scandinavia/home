import moment from "moment";

function formatAsZulu(timestring: string) {
    return moment.utc(timestring).format('HH:mm') + 'z';
}

export { formatAsZulu };
