from decimal import Decimal

import pytest
from rest_framework.test import APIClient

from apps.listings.models import Favorite, Listing, ListingStatus
from apps.properties.models import Property, PropertyType
from apps.users.models import User


@pytest.fixture
def cenario(db):
    dono = User.objects.create_user('dono@example.com', 'Dono', '52998224725', 'SenhaForte123!')
    inquilino = User.objects.create_user('inq@example.com', 'Inquilino', '11144477735', 'SenhaForte123!')
    imovel = Property.objects.create(owner=dono, tipo=PropertyType.CASA, area_m2=80, cep='01001000', logradouro='Rua A',
                                     numero='1', bairro='Centro', cidade='São Paulo', estado='SP', status='ATIVO')
    anuncio = Listing.objects.create(property=imovel, owner=dono, titulo='Casa para excluir', descricao='Descrição',
                                     aluguel=Decimal('1200.00'), status=ListingStatus.PUBLICADO)
    Favorite.objects.create(user=inquilino, listing=anuncio)
    do_dono, do_inquilino = APIClient(), APIClient()
    do_dono.force_authenticate(dono)
    do_inquilino.force_authenticate(inquilino)
    return do_dono, do_inquilino, imovel, anuncio


def visiveis(cliente, url):
    dados = cliente.get(url).json()
    while isinstance(dados, dict) and 'results' not in dados:
        dados = dados['data']
    return dados['results'] if isinstance(dados, dict) else dados


def conferir_invisivel(inquilino, anuncio):
    for url in ('/api/v1/listings/', '/api/v1/listings/featured/', '/api/v1/search/?q=excluir', '/api/v1/users/me/favorites/'):
        assert visiveis(inquilino, url) == [], url
    assert inquilino.get(f'/api/v1/listings/{anuncio.id}/').status_code == 404


def test_anuncio_excluido_nao_aparece_para_inquilinos(cenario):
    dono, inquilino, _, anuncio = cenario
    assert dono.delete(f'/api/v1/listings/{anuncio.id}/').status_code == 204
    conferir_invisivel(inquilino, anuncio)


def test_imovel_excluido_esconde_o_anuncio_e_impede_republicar(cenario):
    dono, inquilino, imovel, anuncio = cenario
    assert dono.delete(f'/api/v1/properties/{imovel.id}/').status_code == 204
    conferir_invisivel(inquilino, anuncio)
    assert dono.post(f'/api/v1/listings/{anuncio.id}/publish/').status_code == 400
